const fs = require('node:fs');
const path = require('node:path');

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

const deployRoot = path.join(process.cwd(), 'deploy_package');
const standaloneDest = path.join(deployRoot, 'standalone');

if (fs.existsSync(deployRoot)) {
  fs.rmSync(deployRoot, { recursive: true, force: true });
}
fs.mkdirSync(standaloneDest, { recursive: true });

copyDir(path.join(process.cwd(), '.next', 'standalone'), standaloneDest);
copyDir(path.join(process.cwd(), '.next', 'static'), path.join(standaloneDest, '.next', 'static'));
copyDir(path.join(process.cwd(), 'public'), path.join(standaloneDest, 'public'));

// Asegurar carpetas de uploads vacias para produccion (no copiar subidas locales de prueba)
fs.mkdirSync(path.join(standaloneDest, 'uploads', 'raffles'), { recursive: true });
fs.mkdirSync(path.join(standaloneDest, 'uploads', 'receipts'), { recursive: true });

const envProdPath = path.join(process.cwd(), '.env.production');
const envLocalPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), '.env.example');

if (fs.existsSync(envProdPath)) {
  fs.copyFileSync(envProdPath, path.join(standaloneDest, '.env'));
  console.log('-> Copiado .env.production a standalone/.env');
} else if (process.env.INCLUDE_LOCAL_ENV === 'true' && fs.existsSync(envLocalPath)) {
  fs.copyFileSync(envLocalPath, path.join(standaloneDest, '.env'));
  console.log('-> Copiado .env local a standalone/.env (INCLUDE_LOCAL_ENV=true)');
} else {
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, path.join(standaloneDest, '.env.example'));
  }
  console.log(
    '-> AVISO: No se copio .env local para evitar sobrescribir secretos de produccion. Sube tu .env real en standalone/.env en cPanel.'
  );
}

const htaccess = `# Proxy reverso cPanel hacia Next.js Standalone (ajusta el puerto si cPanel asigna uno distinto)
RewriteEngine On
RewriteCond %{REQUEST_URI} ^/_next/
RewriteRule ^(.*)$ http://127.0.0.1:3000/$1 [P,L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://127.0.0.1:3000/$1 [P,L]
`;
fs.writeFileSync(path.join(deployRoot, '.htaccess'), htaccess, 'utf8');

const rootServerJs = `// Entrypoint blindado para cPanel / CloudLinux (sin Prisma, UV_THREADPOOL_SIZE=1)
process.env.UV_THREADPOOL_SIZE = '1';
const path = require('path');
const standaloneDir = path.join(__dirname, 'standalone');
process.chdir(standaloneDir);
require(path.join(standaloneDir, 'server.js'));
`;
fs.writeFileSync(path.join(deployRoot, 'server.js'), rootServerJs, 'utf8');

console.log('Paquete standalone generado en ./deploy_package listo para cPanel.');
console.log('IMPORTANTE: Al actualizar en cPanel, conserva la carpeta standalone/uploads/ del servidor.');
