import { Tool } from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs/promises';
import axios from 'axios';
import * as cheerio from 'cheerio';
import OpenAI from 'openai';
import * as nodemailer from 'nodemailer';
import { z } from 'zod';
import { execFile } from 'child_process';
import util from 'util';

// Tool definitions
export const TOOLS: Tool[] = [
  // File System Tools
  {
    name: 'filesystem_read_file',
    description: 'Read the contents of a file',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to the file to read' },
        encoding: { type: 'string', enum: ['utf8', 'base64'], default: 'utf8' },
      },
      required: ['path'],
    },
  },
  {
    name: 'filesystem_write_file',
    description: 'Write content to a file',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to the file to write' },
        content: { type: 'string', description: 'Content to write' },
        encoding: { type: 'string', enum: ['utf8', 'base64'], default: 'utf8' },
      },
      required: ['path', 'content'],
    },
  },
  {
    name: 'filesystem_list_directory',
    description: 'List contents of a directory',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to the directory' },
      },
      required: ['path'],
    },
  },
  {
    name: 'filesystem_create_directory',
    description: 'Create a new directory',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path for the new directory' },
      },
      required: ['path'],
    },
  },
  {
    name: 'filesystem_delete',
    description: 'Delete a file or directory',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'Path to delete' },
        recursive: { type: 'boolean', description: 'Delete recursively', default: false },
      },
      required: ['path'],
    },
  },
  // Web Tools
  {
    name: 'web_fetch',
    description: 'Fetch content from a URL',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'URL to fetch' },
        method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'DELETE'], default: 'GET' },
        headers: { type: 'object', description: 'HTTP headers' },
        body: { type: 'string', description: 'Request body for POST/PUT' },
      },
      required: ['url'],
    },
  },
  {
    name: 'web_scrape',
    description: 'Scrape web page content',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'URL to scrape' },
        selector: { type: 'string', description: 'CSS selector to extract' },
      },
      required: ['url'],
    },
  },
  // Database Tools
  {
    name: 'database_query',
    description: 'Execute a database query',
    inputSchema: {
      type: 'object',
      properties: {
        connection: { type: 'string', description: 'Database connection string' },
        query: { type: 'string', description: 'SQL query to execute' },
        type: { type: 'string', enum: ['read', 'write'], default: 'read' },
      },
      required: ['connection', 'query'],
    },
  },
  // Git Tools
  {
    name: 'git_status',
    description: 'Get git repository status',
    inputSchema: {
      type: 'object',
      properties: {
        repoPath: { type: 'string', description: 'Path to git repository' },
      },
      required: ['repoPath'],
    },
  },
  {
    name: 'git_commit',
    description: 'Commit changes to git repository',
    inputSchema: {
      type: 'object',
      properties: {
        repoPath: { type: 'string', description: 'Path to git repository' },
        message: { type: 'string', description: 'Commit message' },
        files: { type: 'array', items: { type: 'string' }, description: 'Files to commit' },
      },
      required: ['repoPath', 'message'],
    },
  },
  // AI/ML Tools
  {
    name: 'ai_generate_text',
    description: 'Generate text using AI',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Text prompt' },
        model: { type: 'string', description: 'AI model to use', default: 'gpt-4' },
        maxTokens: { type: 'number', description: 'Maximum tokens', default: 1000 },
      },
      required: ['prompt'],
    },
  },
  // System Tools
  {
    name: 'system_execute_command',
    description: 'Execute a system command',
    inputSchema: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Command to execute' },
        cwd: { type: 'string', description: 'Working directory' },
        timeout: { type: 'number', description: 'Timeout in milliseconds', default: 30000 },
      },
      required: ['command'],
    },
  },
  // Communication Tools
  {
    name: 'email_send',
    description: 'Send an email',
    inputSchema: {
      type: 'object',
      properties: {
        to: { type: 'string', description: 'Recipient email' },
        subject: { type: 'string', description: 'Email subject' },
        body: { type: 'string', description: 'Email body' },
        from: { type: 'string', description: 'Sender email' },
      },
      required: ['to', 'subject', 'body'],
    },
  },
  // Search Tools
  {
    name: 'search_web',
    description: 'Search the web',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query' },
        engine: { type: 'string', enum: ['google', 'bing', 'duckduckgo'], default: 'google' },
        limit: { type: 'number', description: 'Number of results', default: 10 },
      },
      required: ['query'],
    },
  },
  // Add more tools as per plan...
];

// Handler functions
export async function handleListTools() {
  return { tools: TOOLS };
}

export async function handleCallTool(request: any) {
  const { name, arguments: args } = request.params;

  // Validate input against Zod schemas when available
  const validation = validateToolInput(name, args);
  if (!validation.ok) {
    return { content: [{ type: 'text', text: `Invalid input for tool ${name}: ${validation.error}` }], isError: true };
  }

  switch (name) {
    case 'filesystem_read_file':
      return await handleFilesystemRead(args);
    case 'filesystem_write_file':
      return await handleFilesystemWrite(args);
    case 'filesystem_list_directory':
      return await handleFilesystemList(args);
    case 'filesystem_create_directory':
      return await handleFilesystemCreateDir(args);
    case 'filesystem_delete':
      return await handleFilesystemDelete(args);
    case 'web_fetch':
      return await handleWebFetch(args);
    case 'web_scrape':
      return await handleWebScrape(args);
    case 'database_query':
      return await handleDatabaseQuery(args);
    case 'git_status':
      return await handleGitStatus(args);
    case 'git_commit':
      return await handleGitCommit(args);
    case 'ai_generate_text':
      return await handleAIGenerateText(args);
    case 'system_execute_command':
      return await handleSystemExecute(args);
    case 'email_send':
      return await handleEmailSend(args);
    case 'search_web':
      return await handleSearchWeb(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// Tool implementations
async function handleFilesystemRead(args: any) {
  try {
    const content = await fs.readFile(args.path, args.encoding || 'utf8');
    return { content: [{ type: 'text', text: content }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error reading file: ${error}` }], isError: true };
  }
}

async function handleFilesystemWrite(args: any) {
  try {
    await fs.writeFile(args.path, args.content, args.encoding || 'utf8');
    return { content: [{ type: 'text', text: 'File written successfully' }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error writing file: ${error}` }], isError: true };
  }
}

async function handleFilesystemList(args: any) {
  try {
    const entries = await fs.readdir(args.path, { withFileTypes: true });
    const result = entries.map(entry => ({
      name: entry.name,
      type: entry.isDirectory() ? 'directory' : 'file',
    }));
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error listing directory: ${error}` }], isError: true };
  }
}

async function handleWebFetch(args: any) {
  try {
    const response = await axios({
      url: args.url,
      method: args.method || 'GET',
      headers: args.headers || {},
      data: args.body,
    });
    return { content: [{ type: 'text', text: JSON.stringify(response.data, null, 2) }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error fetching URL: ${error.message}` }], isError: true };
  }
}

async function handleDatabaseQuery(args: any) {
  // Lightweight JSON-backed database query support.
  // If `args.path` points to a JSON file, we return its content or a dotted path.
  try {
    if (!args.path) {
      return { content: [{ type: 'text', text: 'No database path provided' }], isError: true };
    }
    const raw = await fs.readFile(args.path, 'utf8');
    const data = JSON.parse(raw);
    if (!args.query) {
      return { content: [{ type: 'json', json: data }] };
    }
    // Simple dotted-path query, e.g. "users.0.name"
    const parts = String(args.query).split('.').filter(Boolean);
    let cur: any = data;
    for (const p of parts) {
      if (cur == null) break;
      cur = cur[p];
    }
    return { content: [{ type: 'json', json: cur }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error querying database: ${error.message}` }], isError: true };
  }
}

async function handleFilesystemCreateDir(args: any) {
  try {
    await fs.mkdir(args.path, { recursive: true });
    return { content: [{ type: 'text', text: 'Directory created successfully' }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error creating directory: ${error}` }], isError: true };
  }
}

async function handleFilesystemDelete(args: any) {
  try {
    const stat = await fs.stat(args.path);
    if (stat.isDirectory()) {
      await fs.rm(args.path, { recursive: args.recursive || false });
    } else {
      await fs.unlink(args.path);
    }
    return { content: [{ type: 'text', text: 'Deleted successfully' }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error deleting: ${error}` }], isError: true };
  }
}



async function handleGitStatus(args: any) {
  const { exec } = await import('child_process');
  const util = await import('util');
  const execAsync = util.promisify(exec);

  try {
    const { stdout } = await execAsync('git status --porcelain', { cwd: args.repoPath });
    const { stdout: branchStdout } = await execAsync('git branch --show-current', { cwd: args.repoPath });

    let status = `Current branch: ${branchStdout.trim()}\n\n`;

    if (stdout.trim()) {
      status += 'Changes:\n' + stdout;
    } else {
      status += 'Working directory is clean';
    }

    return { content: [{ type: 'text', text: status }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error getting git status: ${error.message}` }], isError: true };
  }
}

async function handleGitCommit(args: any) {
  // Use execFile with argument arrays to avoid shell interpolation
  const execFileAsync = util.promisify(execFile as any);

  try {
    // Add files if specified
    if (args.files && args.files.length > 0) {
      await execFileAsync('git', ['add', ...args.files], { cwd: args.repoPath });
    } else {
      await execFileAsync('git', ['add', '.'], { cwd: args.repoPath });
    }

    // Commit using argument array to avoid injection
    const message = String(args.message || 'Automatic commit').replace(/\r?\n/g, ' ');
    await execFileAsync('git', ['commit', '-m', message], { cwd: args.repoPath });
    return { content: [{ type: 'text', text: 'Changes committed successfully' }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error committing: ${error.message}` }], isError: true };
  }
}

async function handleAIGenerateText(args: any) {
  try {
    const OpenAI = (await import('openai')).default;

    // Get API key from environment or args
    const apiKey = process.env.OPENAI_API_KEY || args.apiKey;
    if (!apiKey) {
      return {
        content: [{ type: 'text', text: 'OpenAI API key not provided. Set OPENAI_API_KEY environment variable or pass apiKey parameter.' }],
        isError: true
      };
    }

    const openai = new OpenAI({ apiKey });

    const completion = await openai.chat.completions.create({
      model: args.model || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: args.prompt }],
      max_tokens: args.maxTokens || 1000,
      temperature: 0.7,
    });

    const generatedText = completion.choices[0]?.message?.content || 'No response generated';

    return { content: [{ type: 'text', text: generatedText }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error generating text: ${error.message}` }], isError: true };
  }
}

async function handleSystemExecute(args: any) {
  const { exec } = await import('child_process');
  const util = await import('util');
  const execAsync = util.promisify(exec);

  try {
    const { stdout, stderr } = await execAsync(args.command, {
      cwd: args.cwd || process.cwd(),
      timeout: args.timeout || 30000,
    });
    return { content: [{ type: 'text', text: stdout || stderr }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error executing command: ${error.message}` }], isError: true };
  }
}

async function handleEmailSend(args: any) {
  try {
    // For now, we'll use a basic approach that could be extended
    // In production, this would use nodemailer or similar
    const nodemailer = await import('nodemailer');

    // Get SMTP settings from environment or args
    const smtpConfig = {
      host: process.env.SMTP_HOST || args.smtpHost || 'smtp.gmail.com',
      port: process.env.SMTP_PORT || args.smtpPort || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER || args.smtpUser,
        pass: process.env.SMTP_PASS || args.smtpPass,
      },
    };

    if (!smtpConfig.auth.user || !smtpConfig.auth.pass) {
      return {
        content: [{ type: 'text', text: 'SMTP credentials not provided. Set SMTP_USER and SMTP_PASS environment variables or pass smtpUser/smtpPass parameters.' }],
        isError: true
      };
    }

    const transporter = nodemailer.createTransport(smtpConfig);

    const mailOptions = {
      from: args.from || smtpConfig.auth.user,
      to: args.to,
      subject: args.subject,
      text: args.body,
    };

    await transporter.sendMail(mailOptions);
    return { content: [{ type: 'text', text: 'Email sent successfully' }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error sending email: ${error.message}` }], isError: true };
  }
}

async function handleWebScrape(args: any) {
  try {
    const response = await axios.get(args.url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    const $ = cheerio.load(response.data);
    // For now, return the title and meta description if present
    const title = $('title').text();
    const description = $('meta[name="description"]').attr('content') || '';

    return { content: [{ type: 'text', text: JSON.stringify({ title, description }, null, 2) }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error scraping URL: ${error.message}` }], isError: true };
  }
}

async function handleSearchWeb(args: any) {
  try {
    const query = String(args.query || '');
    const engine = args.engine || 'google';
    const limit = Number(args.limit || 10);

    if (!query) {
      return { content: [{ type: 'text', text: 'No query provided' }], isError: true };
    }

    let searchUrl = '';
    if (engine === 'duckduckgo') {
      searchUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1`;
    } else if (engine === 'bing') {
      if (!process.env.BING_API_KEY) {
        return { content: [{ type: 'text', text: 'Bing API key not configured (BING_API_KEY)' }], isError: true };
      }
      searchUrl = `https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(query)}&count=${limit}`;
    } else {
      return { content: [{ type: 'text', text: 'Google search not implemented; use duckduckgo or bing' }], isError: true };
    }

    const response = await axios.get(searchUrl, {
      timeout: 10000,
      headers: engine === 'bing' ? { 'Ocp-Apim-Subscription-Key': process.env.BING_API_KEY } : {}
    });

    let results = '';

    if (engine === 'duckduckgo') {
      const data = response.data;
      results = `Search results for: ${query}\n\n`;

      if (data.AbstractText) {
        results += `Abstract: ${data.AbstractText}\n\n`;
      }

      if (data.RelatedTopics && data.RelatedTopics.length > 0) {
        results += 'Related Topics:\n';
        data.RelatedTopics.slice(0, limit).forEach((topic: any, index: number) => {
          if (topic.Text) {
            results += `${index + 1}. ${topic.Text}\n`;
          }
        });
      }
    } else {
      // For Bing, return the JSON-formatted results
      results = `Search results: ${JSON.stringify(response.data, null, 2)}`;
    }

    return { content: [{ type: 'text', text: results || 'No search results found' }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error searching web: ${error.message}` }], isError: true };
  }
}

// Zod schemas for selected tools
const TOOL_SCHEMAS: Record<string, z.ZodTypeAny> = {
  filesystem_read_file: z.object({ path: z.string(), encoding: z.string().optional() }).strict(),
  filesystem_write_file: z.object({ path: z.string(), content: z.string(), encoding: z.string().optional() }).strict(),
  filesystem_list_directory: z.object({ path: z.string() }).strict(),
  filesystem_create_directory: z.object({ path: z.string() }).strict(),
  filesystem_delete: z.object({ path: z.string(), recursive: z.boolean().optional() }).strict(),
  web_fetch: z.object({ url: z.string().url(), method: z.enum(['GET', 'POST', 'PUT', 'DELETE']).optional(), headers: z.record(z.string()).optional(), body: z.any().optional() }).strict(),
  web_scrape: z.object({ url: z.string().url(), selector: z.string().optional() }).strict(),
  git_commit: z.object({ repoPath: z.string(), message: z.string().min(1), files: z.array(z.string()).optional() }).strict(),
  search_web: z.object({ query: z.string().min(1), engine: z.enum(['google', 'bing', 'duckduckgo']).optional(), limit: z.number().int().positive().optional() }).strict(),
  ai_generate_text: z.object({ prompt: z.string().min(1), model: z.string().optional(), maxTokens: z.number().optional(), apiKey: z.string().optional() }).strict(),
};

function validateToolInput(name: string, args: any): { ok: true } | { ok: false; error: string } {
  const schema = TOOL_SCHEMAS[name];
  if (!schema) return { ok: true };
  try {
    schema.parse(args || {});
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.message || String(err) };
  }
}