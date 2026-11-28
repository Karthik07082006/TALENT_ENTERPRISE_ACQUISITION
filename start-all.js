const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const rootDir = __dirname;
const backendDir = path.join(rootDir, 'Career Link Services - Backend');
const frontendDir = path.join(rootDir, 'Career Link Services - Forntend');

const mvnCmd = process.platform === 'win32' ? 'mvn.cmd' : 'mvn';
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const javaCmd = 'java';

// Colors for terminal formatting
const cyan = '\x1b[36m';
const green = '\x1b[32m';
const yellow = '\x1b[33m';
const magenta = '\x1b[35m';
const bold = '\x1b[1m';
const underline = '\x1b[4m';
const reset = '\x1b[0m';

function getNetworkIps() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }
  return addresses;
}

function runJarOrMaven(name, serviceFolder, jarName, extraArgs = [], envVars = {}) {
  const targetDir = path.join(backendDir, serviceFolder, 'target');
  const jarPath = path.join(targetDir, jarName);

  if (fs.existsSync(jarPath)) {
    console.log(`[BOOT] Launching ${name} from JAR (${jarName})...`);
    // Run java inside the target directory so jarName requires no path with spaces
    return runService(name, targetDir, javaCmd, ['-jar', jarName, ...extraArgs], envVars);
  } else {
    const cwd = path.join(backendDir, serviceFolder);
    console.log(`[BOOT] JAR not found, launching ${name} with Maven...`);
    return runService(name, cwd, mvnCmd, ['spring-boot:run', ...extraArgs], envVars);
  }
}

function runService(name, cwd, cmd, args, envVars = {}) {
  console.log(`[START] ${name} -> ${cmd} ${args.join(' ')}`);
  // On Windows, use shell: false for java and shell: true for cmd scripts (mvn, npm)
  const isCmdScript = cmd.endsWith('.cmd') || cmd.endsWith('.bat') || cmd === 'npm' || cmd === 'mvn';
  const child = spawn(cmd, args, {
    cwd,
    stdio: 'inherit',
    shell: isCmdScript,
    env: { ...process.env, ...envVars }
  });

  child.on('error', (err) => {
    console.error(`[ERROR] Failed to start ${name}:`, err);
  });

  child.on('exit', (code) => {
    console.log(`[EXIT] ${name} exited with code ${code}`);
  });

  return child;
}

async function startAll() {
  console.log('================================================================');
  console.log('   Starting CareerLink Microservices & React Frontend System    ');
  console.log('================================================================');

  // 1. Eureka Server (8761)
  runJarOrMaven(
    'EurekaServer',
    'CareerLinkEurekaServer',
    'CareerLinkEurekaServer-0.0.1-SNAPSHOT.jar',
    ['-Dserver.port=8761']
  );

  console.log('Waiting 10 seconds for Eureka Server registry initialization...');
  await new Promise((resolve) => setTimeout(resolve, 10000));

  // 2. Microservices (Auth, Job, Profile, Application)
  runJarOrMaven(
    'AuthService',
    'CareerLinkAuthService',
    'CareerLinkAuthService-0.0.1-SNAPSHOT.jar'
  );

  runJarOrMaven(
    'JobService',
    'CareerLinkJobService',
    'CareerLinkJobService-0.0.1-SNAPSHOT.jar'
  );

  runJarOrMaven(
    'ProfileService',
    'CareerLinkProfileService',
    'CareerLinkProfileService-0.0.1-SNAPSHOT.jar'
  );

  runJarOrMaven(
    'ApplicationService',
    'CareerLinkApplicationService',
    'CareerLinkApplicationService-0.0.1-SNAPSHOT.jar'
  );

  console.log('Waiting 10 seconds for services to register with Eureka...');
  await new Promise((resolve) => setTimeout(resolve, 10000));

  // 3. API Gateway (8085)
  runJarOrMaven(
    'APIGateway',
    'CareerLinkAPIGateway',
    'CareerLinkAPIGateway-0.0.1-SNAPSHOT.jar',
    ['-Dserver.port=8085'],
    { PORT: '8085' }
  );

  console.log('Waiting 5 seconds for API Gateway routing to stabilize...');
  await new Promise((resolve) => setTimeout(resolve, 5000));

  // 4. React Frontend (3000)
  runService(
    'Frontend',
    frontendDir,
    npmCmd,
    ['start']
  );

  const ips = getNetworkIps();
  const primaryIp = ips.find((ip) => !ip.startsWith('192.168.137.')) || ips[0] || '127.0.0.1';

  setTimeout(() => {
    console.log('\n\n' + '='.repeat(68));
    console.log(` ${bold}${green}CareerLink Talent Acquisition Engine - Active Portals${reset}`);
    console.log('='.repeat(68));
    console.log(`\n  ${bold}Frontend Application:${reset}`);
    console.log(`  > ${bold}Local:${reset}    ${cyan}${underline}http://localhost:3000/${reset}`);
    console.log(`  > ${bold}Network:${reset}  ${cyan}${underline}http://${primaryIp}:3000/${reset}`);
    if (ips.length > 1) {
      ips.filter((ip) => ip !== primaryIp).forEach((ip) => {
        console.log(`            ${cyan}${underline}http://${ip}:3000/${reset}`);
      });
    }

    console.log(`\n  ${bold}System Microservices & Gateway Endpoints:${reset}`);
    console.log(`  > ${bold}API Gateway:${reset}       ${magenta}${underline}http://localhost:8085${reset}`);
    console.log(`  > ${bold}Eureka Registry:${reset}   ${magenta}${underline}http://localhost:8761${reset}`);
    console.log(`  > ${bold}Auth Service:${reset}      ${yellow}http://localhost:8081${reset}`);
    console.log(`  > ${bold}Job Service:${reset}       ${yellow}http://localhost:8082${reset}`);
    console.log(`  > ${bold}Profile Service:${reset}   ${yellow}http://localhost:8083${reset}`);
    console.log(`  > ${bold}Application Svc:${reset}   ${yellow}http://localhost:8084${reset}`);
    console.log('\n' + '='.repeat(68) + '\n');
  }, 4000);
}

startAll();
