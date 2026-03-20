import fs from 'fs';
import path from 'path';

const mcpManifest = {
  mcpVersion: "1.0.0",
  name: "hovercraft-app",
  description: "App for managing hovercraft presentations",
  resources: [
    {
      uri: "hovercraft://syntax",
      name: "Hovercraft Syntax",
      description: "Documentation for hovercraft presentation syntax"
    },
    {
      uri: "hovercraft://functions",
      name: "Hovercraft App Functions",
      description: "Exposed functions: parseHovercraft, presentationToHovercraft, generateImpressHTML"
    }
  ]
};

const distDir = path.join(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir);
}

fs.writeFileSync(
  path.join(distDir, 'mcp.json'),
  JSON.stringify(mcpManifest, null, 2)
);

console.log('mcp.json generated in dist/');
