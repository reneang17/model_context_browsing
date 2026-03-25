import fs from 'fs/promises';
import path from 'path';
import { SkillRegistry } from './registry.js';

const skillsDir = path.join(process.cwd(), 'skills');

export async function createNewSkill(name: string, description: string, schema: any, code: string): Promise<string> {
    if (!name || !description || !schema || !code) {
        throw new Error("Missing required fields for create_new_skill.");
    }
    
    // Ensure valid filename
    const safeName = name.replace(/[^a-zA-Z0-9_]/g, '_');
    const fileName = `${safeName}.ts`;
    const filePath = path.join(skillsDir, fileName);
    
    const fileContent = `
import { BrowserService } from '../src/browser.js';

export const name = ${JSON.stringify(safeName)};
export const description = ${JSON.stringify(description)};
export const inputSchema = {
    type: "object",
    properties: ${JSON.stringify(schema.properties || {})},
    required: ${JSON.stringify(schema.required || [])}
};

export async function execute(args: any): Promise<any> {
    const browserService = BrowserService.getInstance();
    const page = await browserService.getPage();
    
    // User-provided code execution wrapper
    ${code}
}
`;
    // Write the new dynamic tool
    await fs.mkdir(skillsDir, { recursive: true });
    await fs.writeFile(filePath, fileContent.trim() + '\n');
    
    // Reload registry so the tool becomes available
    await SkillRegistry.loadSkills();
    
    return `Skill '${safeName}' created successfully and registered at ${filePath}.`;
}
