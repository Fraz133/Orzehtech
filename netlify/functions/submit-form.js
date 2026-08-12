export const handler = async (event, context) => {
  // Only allow POST requests
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const rawBody = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
    const data = JSON.parse(rawBody);
    
    // Read Odoo credentials from Netlify Environment Variables
    const url = (process.env.ODOO_URL || "").replace(/\/$/, "");
    const db = process.env.ODOO_DB;
    const username = process.env.ODOO_USERNAME;
    const password = process.env.ODOO_API_KEY;

    if (!url || !db || !username || !password) {
      console.error("Missing Odoo configuration in environment variables");
      return { 
        statusCode: 500, 
        body: JSON.stringify({ error: "Server configuration error." }) 
      };
    }

    // 1. Authenticate with Odoo via JSON-RPC
    const authRes = await fetch(`${url}/jsonrpc`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "call",
        params: {
          service: "common",
          method: "authenticate",
          args: [db, username, password, {}],
        },
        id: Math.floor(Math.random() * 1000000),
      }),
    });

    const authData = await authRes.json();
    const uid = authData.result;

    if (!uid) {
      console.error("Odoo authentication failed. Check credentials.");
      return { 
        statusCode: 401, 
        body: JSON.stringify({ error: "CRM Authentication failed." }) 
      };
    }

    // 2. Format the lead data
    const leadName = `${data.helpArea || "Consultation Request"} - ${data.companyName || "Unknown"}`;
    
    const descriptionLines = [];
    if (data.companySize) descriptionLines.push(`Company Size: ${data.companySize}`);
    if (data.currentChallenge) descriptionLines.push(`Challenge: ${data.currentChallenge}`);
    if (data.preferredTimeline) descriptionLines.push(`Timeline: ${data.preferredTimeline}`);
    if (data.description) descriptionLines.push(`\nDescription:\n${data.description}`);
    
    const description = descriptionLines.join("\n");

    // 2.5 Find or Create "Website" tag
    const tagSearchRes = await fetch(`${url}/jsonrpc`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "call",
        params: {
          service: "object",
          method: "execute_kw",
          args: [db, uid, password, "crm.tag", "search", [[["name", "=", "Website"]]]],
        },
        id: Math.floor(Math.random() * 1000000),
      }),
    });
    const tagSearchData = await tagSearchRes.json();
    let tagId = tagSearchData.result && tagSearchData.result.length > 0 ? tagSearchData.result[0] : null;

    if (!tagId && !tagSearchData.error) {
      const tagCreateRes = await fetch(`${url}/jsonrpc`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "call",
          params: {
            service: "object",
            method: "execute_kw",
            args: [db, uid, password, "crm.tag", "create", [{ name: "Website" }]],
          },
          id: Math.floor(Math.random() * 1000000),
        }),
      });
      const tagCreateData = await tagCreateRes.json();
      tagId = tagCreateData.result;
    }

    const leadData = {
      name: leadName,
      contact_name: data.fullName || "",
      email_from: data.email || "",
      partner_name: data.companyName || "",
      function: data.role || "",
      description: description,
      type: "opportunity",
      tag_ids: tagId ? [[6, 0, [tagId]]] : [],
    };

    // 3. Create the lead in Odoo
    const createRes = await fetch(`${url}/jsonrpc`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "call",
        params: {
          service: "object",
          method: "execute_kw",
          args: [db, uid, password, "crm.lead", "create", [leadData]],
        },
        id: Math.floor(Math.random() * 1000000),
      }),
    });

    const createData = await createRes.json();

    if (createData.error) {
      console.error("Odoo error:", createData.error);
      return { 
        statusCode: 500, 
        body: JSON.stringify({ error: "Failed to create lead in CRM." }) 
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, lead_id: createData.result }),
    };

  } catch (error) {
    console.error("Function error:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message || "Internal Server Error" }),
    };
  }
};
