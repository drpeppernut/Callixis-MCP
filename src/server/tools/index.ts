import { Tool } from '@modelcontextprotocol/sdk/types.js';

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
  const fs = await import('fs/promises');
  try {
    const content = await fs.readFile(args.path, args.encoding || 'utf8');
    return { content: [{ type: 'text', text: content }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error reading file: ${error}` }], isError: true };
  }
}

async function handleFilesystemWrite(args: any) {
  const fs = await import('fs/promises');
  try {
    await fs.writeFile(args.path, args.content, args.encoding || 'utf8');
    return { content: [{ type: 'text', text: 'File written successfully' }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error writing file: ${error}` }], isError: true };
  }
}

async function handleFilesystemList(args: any) {
  const fs = await import('fs/promises');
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
  const axios = (await import('axios')).default;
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
  // Placeholder - would need database driver
  return { content: [{ type: 'text', text: 'Database query not implemented yet' }] };
}

async function handleFilesystemCreateDir(args: any) {
  const fs = await import('fs/promises');
  try {
    await fs.mkdir(args.path, { recursive: true });
    return { content: [{ type: 'text', text: 'Directory created successfully' }] };
  } catch (error) {
    return { content: [{ type: 'text', text: `Error creating directory: ${error}` }], isError: true };
  }
}

async function handleFilesystemDelete(args: any) {
  const fs = await import('fs/promises');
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

async function handleWebScrape(args: any) {
  const axios = (await import('axios')).default;
  const cheerio = await import('cheerio');

  try {
    const response = await axios.get(args.url, {
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    let result = '';

    if (args.selector) {
      // Extract specific elements
      $(args.selector).each((i, elem) => {
        result += $(elem).text().trim() + '\n';
      });
    } else {
      // Extract main content (basic approach)
      $('title').each((i, elem) => {
        result += `Title: ${$(elem).text().trim()}\n`;
      });

      $('h1, h2, h3, p').each((i, elem) => {
        const text = $(elem).text().trim();
        if (text.length > 20) { // Filter out very short text
          result += text + '\n\n';
        }
      });
    }

    return { content: [{ type: 'text', text: result || 'No content found' }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error scraping URL: ${error.message}` }], isError: true };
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
  const { exec } = await import('child_process');
  const util = await import('util');
  const execAsync = util.promisify(exec);

  try {
    // Add files if specified
    if (args.files && args.files.length > 0) {
      await execAsync(`git add ${args.files.join(' ')}`, { cwd: args.repoPath });
    } else {
      await execAsync('git add .', { cwd: args.repoPath });
    }

    // Commit
    await execAsync(`git commit -m "${args.message}"`, { cwd: args.repoPath });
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

    const transporter = nodemailer.createTransporter(smtpConfig);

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

async function handleSearchWeb(args: any) {
  const axios = (await import('axios')).default;

  try {
    let searchUrl = '';
    const query = encodeURIComponent(args.query);
    const limit = args.limit || 10;

    switch (args.engine || 'duckduckgo') {
      case 'google':
        // Note: Google requires API key for programmatic access
        searchUrl = `https://www.googleapis.com/customsearch/v1?key=${process.env.GOOGLE_API_KEY}&cx=${process.env.GOOGLE_SEARCH_ENGINE_ID}&q=${query}&num=${limit}`;
        break;
      case 'bing':
        // Bing also requires API key
        searchUrl = `https://api.bing.microsoft.com/v7.0/search?q=${query}&count=${limit}`;
        break;
      case 'duckduckgo':
      default:
        // DuckDuckGo instant answer API
        searchUrl = `https://api.duckduckgo.com/?q=${query}&format=json&no_html=1&skip_disambig=1`;
        break;
    }

    const response = await axios.get(searchUrl, {
      timeout: 10000,
      headers: args.engine === 'bing' ? { 'Ocp-Apim-Subscription-Key': process.env.BING_API_KEY } : {}
    });

    let results = '';

    if (args.engine === 'duckduckgo') {
      const data = response.data;
      results = `Search results for: ${args.query}\n\n`;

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
      // For Google/Bing APIs, parse their response format
      results = `Search results: ${JSON.stringify(response.data, null, 2)}`;
    }

    return { content: [{ type: 'text', text: results || 'No search results found' }] };
  } catch (error: any) {
    return { content: [{ type: 'text', text: `Error searching web: ${error.message}` }], isError: true };
  }
}