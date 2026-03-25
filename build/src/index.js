import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { SkillRegistry } from "./registry.js";
import { createNewSkill } from "./teach.js";
const server = new Server({
    name: "model-context-browser",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// Built-in tool definition
const TEACH_SKILL_TOOL = {
    name: "create_new_skill",
    description: "Accepts a name, description, schema, and raw Playwright code, then automatically generates a new .ts file in the ./skills directory so it becomes a permanent tool.",
    inputSchema: {
        type: "object",
        properties: {
            name: { type: "string" },
            description: { type: "string" },
            schema: {
                type: "object",
                description: "JSON Schema for the inputs expected by the generated tool. Should contain 'properties' and 'required'."
            },
            code: {
                type: "string",
                description: "Raw Playwright TypeScript code that performs actions on a `page` object (available as a local variable). Make sure to await actions and return the final result."
            }
        },
        required: ["name", "description", "schema", "code"]
    }
};
server.setRequestHandler(ListToolsRequestSchema, async () => {
    const dynamicSkills = SkillRegistry.getSkills().map(skill => ({
        name: skill.name,
        description: skill.description,
        inputSchema: skill.inputSchema
    }));
    return {
        tools: [TEACH_SKILL_TOOL, ...dynamicSkills],
    };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    if (name === "create_new_skill") {
        try {
            if (!args || typeof args !== "object")
                throw new Error("Invalid arguments");
            const { name: skillName, description, schema, code } = args;
            const result = await createNewSkill(skillName, description, schema, code);
            return {
                content: [{ type: "text", text: result }],
            };
        }
        catch (e) {
            return {
                content: [{ type: "text", text: `Error creating skill: ${e.message}` }],
                isError: true,
            };
        }
    }
    // Handle dynamic skills
    const skill = SkillRegistry.getSkill(name);
    if (skill) {
        try {
            const result = await skill.execute(args);
            const textOutput = typeof result === 'string' ? result : JSON.stringify(result, null, 2);
            return {
                content: [{ type: "text", text: textOutput || "Success" }],
            };
        }
        catch (e) {
            return {
                content: [{ type: "text", text: `Error executing skill ${name}: ${e.message}` }],
                isError: true,
            };
        }
    }
    return {
        content: [{ type: "text", text: `Tool ${name} not found.` }],
        isError: true,
    };
});
async function main() {
    await SkillRegistry.loadSkills();
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Playwright MCP Server running on stdio");
}
main().catch((error) => {
    console.error("Server error:", error);
    process.exit(1);
});
