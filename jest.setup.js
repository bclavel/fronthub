import '@testing-library/jest-dom'

// Polyfill for TextEncoder/TextDecoder required by MongoDB in tests
if (typeof global.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util');
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

// Polyfill for Next.js 15 web APIs in Node.js test environment
// In Node 18+, these are available globally, but Jest may need explicit assignment
if (typeof global.Request === 'undefined') {
  // Try to use native Node.js fetch APIs (Node 18+)
  try {
    const { webcrypto } = require('crypto');
    global.crypto = webcrypto;
  } catch (e) {
    // Fallback if crypto not available
  }

  // Simple mock implementations for test environment
  global.Request = class Request {
    constructor(input, init = {}) {
      this.url = typeof input === 'string' ? input : input.url;
      this.method = init.method || 'GET';
      this.headers = init.headers || {};
      this.body = init.body;
    }
  };

  global.Response = class Response {
    constructor(body, init = {}) {
      this.body = body;
      this.status = init.status || 200;
      this.statusText = init.statusText || 'OK';
      this.headers = init.headers || {};
      this.ok = this.status >= 200 && this.status < 300;
    }

    async json() {
      return JSON.parse(this.body);
    }

    async text() {
      return String(this.body);
    }
  };

  global.Headers = class Headers {
    constructor(init = {}) {
      this._headers = {};
      if (init) {
        Object.entries(init).forEach(([key, value]) => {
          this._headers[key.toLowerCase()] = value;
        });
      }
    }

    get(name) {
      return this._headers[name.toLowerCase()];
    }

    set(name, value) {
      this._headers[name.toLowerCase()] = value;
    }
  };

  global.fetch = global.fetch || function fetch() {
    return Promise.resolve(new global.Response('{}', { status: 200 }));
  };
}

// Mock react-pdf to avoid ESM transformation issues
jest.mock('react-pdf', () => {
  const React = require('react');
  return {
    Document: ({ children, onLoadSuccess }) => {
      // Simulate successful PDF load
      if (onLoadSuccess) {
        onLoadSuccess({ numPages: 5 });
      }
      return React.createElement('div', { 'data-testid': 'mock-pdf-document' }, children);
    },
    Page: ({ pageNumber }) => {
      return React.createElement('div', { 'data-testid': `mock-pdf-page-${pageNumber}` }, `Page ${pageNumber}`);
    },
    pdfjs: {
      GlobalWorkerOptions: {
        workerSrc: '',
      },
    },
  };
});

// Mock pdfjs-dist
jest.mock('pdfjs-dist', () => ({
  getDocument: jest.fn(),
  GlobalWorkerOptions: {
    workerSrc: '',
  },
}));
