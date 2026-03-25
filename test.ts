import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

async function run() {
  const transport = new StdioClientTransport({
    command: "npx",
    args: ["tsx", "src/index.ts"],
  });

  const client = new Client(
    { name: "test-client", version: "1.0.0" },
    { capabilities: {} }
  );

  await client.connect(transport);
  console.log("Connected to MCP server!");

  const response = await client.listTools();
  console.log("Available tools:", JSON.stringify(response.tools.map((t: any) => t.name), null, 2));
  
  // Test create_new_skill dynamically
  console.log("Testing create_new_skill...");
  const createRes = await client.callTool({
      name: "create_new_skill",
      arguments: {
          name: "get_page_title",
          description: "Gets the title of the page",
          schema: { properties: { url: { type: "string" } }, required: ["url"] },
          code: `
             await page.goto(args.url);
             return await page.title();
          `
      }
  });
  console.log("Create result:", createRes);
  
  const response2 = await client.listTools();
  console.log("Available tools after teaching:", JSON.stringify(response2.tools.map((t: any) => t.name), null, 2));
  
  process.exit(0);
}

run().catch((e) => {
    console.error(e);
    process.exit(1);
});
