import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
const skillsDir = path.join(process.cwd(), 'skills');
export class SkillRegistry {
    static skills = new Map();
    static async loadSkills() {
        this.skills.clear();
        if (!fs.existsSync(skillsDir)) {
            fs.mkdirSync(skillsDir, { recursive: true });
            return;
        }
        const files = fs.readdirSync(skillsDir).filter((f) => f.endsWith('.ts') || f.endsWith('.js'));
        for (const file of files) {
            try {
                const filePath = path.join(skillsDir, file);
                // Avoid module caching by appending a query param
                const fileUrl = pathToFileURL(filePath).href + '?t=' + Date.now();
                const module = await import(fileUrl);
                const skill = module.default || module;
                if (skill.name && skill.description && skill.inputSchema && typeof skill.execute === 'function') {
                    this.skills.set(skill.name, skill);
                    console.error(`Registered skill: ${skill.name}`);
                }
                else {
                    console.error(`Skill ${file} is missing required exports.`);
                }
            }
            catch (e) {
                console.error(`Failed to load skill ${file}:`, e);
            }
        }
    }
    static getSkills() {
        return Array.from(this.skills.values());
    }
    static getSkill(name) {
        return this.skills.get(name);
    }
}
