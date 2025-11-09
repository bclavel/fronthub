/**
 * CI/CD Workflow Validation Tests
 *
 * These tests verify the GitHub Actions workflow configuration is valid and complete.
 * Tests focus on ensuring all required CI/CD steps are present and properly configured.
 */

import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

describe('CI/CD Workflow Configuration', () => {
  const workflowPath = join(process.cwd(), '.github', 'workflows', 'ci.yml');
  let workflowContent: string;

  beforeAll(() => {
    // Check if workflow file exists
    if (!existsSync(workflowPath)) {
      throw new Error(`GitHub Actions workflow file not found at ${workflowPath}`);
    }

    // Read workflow file
    workflowContent = readFileSync(workflowPath, 'utf-8');
  });

  describe('Workflow File Syntax', () => {
    test('workflow file exists and is readable', () => {
      expect(existsSync(workflowPath)).toBe(true);
      expect(workflowContent).toBeTruthy();
      expect(workflowContent.length).toBeGreaterThan(0);
    });

    test('workflow has valid YAML structure', () => {
      // Check for basic YAML structure indicators
      expect(workflowContent).toContain('name:');
      expect(workflowContent).toContain('on:');
      expect(workflowContent).toContain('jobs:');

      // Should not contain common YAML syntax errors
      const lines = workflowContent.split('\n');
      lines.forEach((line, index) => {
        // Check for tabs (YAML requires spaces)
        if (line.includes('\t')) {
          throw new Error(`Line ${index + 1} contains tab characters. YAML requires spaces.`);
        }
      });
    });

    test('workflow has a descriptive name', () => {
      const nameMatch = workflowContent.match(/name:\s*['"]?([^'"]+)['"]?/);
      expect(nameMatch).toBeTruthy();
      expect(nameMatch![1]).toBeTruthy();
      expect(nameMatch![1].length).toBeGreaterThan(0);
    });
  });

  describe('Required Workflow Steps', () => {
    test('workflow includes checkout step', () => {
      expect(workflowContent).toContain('actions/checkout');
      expect(workflowContent.toLowerCase()).toContain('checkout code');
    });

    test('workflow includes Node.js setup step', () => {
      expect(workflowContent).toContain('actions/setup-node');
      expect(workflowContent.toLowerCase()).toContain('setup node');
    });

    test('workflow includes install dependencies step', () => {
      expect(workflowContent).toContain('pnpm install');
      expect(workflowContent.toLowerCase()).toContain('install dependencies');
    });

    test('workflow includes linting step', () => {
      expect(workflowContent).toContain('pnpm lint');
      expect(workflowContent.toLowerCase()).toContain('lint');
    });

    test('workflow includes type-check step', () => {
      const hasTypeCheck =
        workflowContent.includes('pnpm type-check') ||
        workflowContent.includes('tsc --noEmit');
      expect(hasTypeCheck).toBe(true);
      expect(workflowContent.toLowerCase()).toContain('type check');
    });

    test('workflow includes test step with coverage', () => {
      expect(workflowContent).toContain('pnpm test');
      expect(workflowContent).toContain('--coverage');
      expect(workflowContent).toContain('--maxWorkers=2');
    });

    test('workflow includes build step', () => {
      expect(workflowContent).toContain('pnpm build');
      expect(workflowContent.toLowerCase()).toContain('build');
    });
  });

  describe('Workflow Triggers', () => {
    test('workflow triggers on push to main branch only', () => {
      expect(workflowContent).toContain('push:');
      expect(workflowContent).toContain('branches:');
      expect(workflowContent).toContain('- main');

      // Should not trigger on pull requests or other branches
      expect(workflowContent).not.toContain('pull_request:');
    });
  });

  describe('Node.js Version Configuration', () => {
    test('workflow uses Node.js version 22 (LTS)', () => {
      const nodeVersionMatch = workflowContent.match(/node-version:\s*['"]?(\d+)/);
      expect(nodeVersionMatch).toBeTruthy();

      const nodeVersion = parseInt(nodeVersionMatch![1], 10);
      expect(nodeVersion).toBe(22);
    });

    test('workflow uses pnpm cache', () => {
      expect(workflowContent).toContain('cache:');
      expect(workflowContent).toContain('pnpm');
    });
  });

  describe('Security & Environment Variables', () => {
    test('workflow does not expose secrets in logs', () => {
      // Workflow should not contain hardcoded secrets
      const suspiciousPatterns = [
        /mongodb\+srv:\/\/[^:]+:[^@]+@/i, // MongoDB connection string
        /password\s*[:=]\s*['"][^'"]+['"]/i, // Hardcoded passwords
        /secret\s*[:=]\s*['"][^'"]+['"]/i, // Hardcoded secrets
        /api[_-]?key\s*[:=]\s*['"][^'"]+['"]/i, // API keys
      ];

      suspiciousPatterns.forEach(pattern => {
        expect(workflowContent).not.toMatch(pattern);
      });
    });

    test('workflow does not require environment variables for CI', () => {
      // CI pipeline should not require MONGODB_URI, NEXTAUTH_URL, etc.
      // These are only needed for deployment (Vercel handles this)
      const envSection = workflowContent.match(/env:\s*\n([\s\S]*?)(?=\n\S|\n$)/);

      if (envSection) {
        const envVars = envSection[1];
        // Should not require production secrets
        expect(envVars).not.toContain('MONGODB_URI');
        expect(envVars).not.toContain('NEXTAUTH_SECRET');
      }
    });
  });

  describe('Workflow Configuration Best Practices', () => {
    test('workflow runs on ubuntu-latest', () => {
      expect(workflowContent).toContain('runs-on:');
      expect(workflowContent).toContain('ubuntu-latest');
    });

    test('workflow uses specific action versions (not @master)', () => {
      const actionMatches = workflowContent.matchAll(/uses:\s*([^\s]+)/g);
      const actions = Array.from(actionMatches).map(match => match[1]);

      actions.forEach(action => {
        // Should use @v4 or similar, not @master
        if (action.includes('actions/')) {
          expect(action).toMatch(/@v\d+/);
          expect(action).not.toContain('@master');
          expect(action).not.toContain('@main');
        }
      });
    });

    test('workflow has all steps in correct order', () => {
      const lines = workflowContent.split('\n');
      let checkoutIndex = -1;
      let setupNodeIndex = -1;
      let installIndex = -1;
      let lintIndex = -1;
      let typeCheckIndex = -1;
      let testIndex = -1;
      let buildIndex = -1;

      lines.forEach((line, index) => {
        if (line.includes('actions/checkout')) checkoutIndex = index;
        if (line.includes('actions/setup-node')) setupNodeIndex = index;
        if (line.includes('pnpm install')) installIndex = index;
        if (line.includes('pnpm lint')) lintIndex = index;
        if (line.includes('tsc --noEmit') || line.includes('type-check')) typeCheckIndex = index;
        if (line.includes('pnpm test')) testIndex = index;
        if (line.includes('pnpm build')) buildIndex = index;
      });

      // Verify order: checkout -> setup -> install -> lint/type-check/test -> build
      expect(checkoutIndex).toBeLessThan(setupNodeIndex);
      expect(setupNodeIndex).toBeLessThan(installIndex);
      expect(installIndex).toBeLessThan(lintIndex);
      expect(installIndex).toBeLessThan(typeCheckIndex);
      expect(installIndex).toBeLessThan(testIndex);
      expect(testIndex).toBeLessThan(buildIndex);
    });
  });
});
