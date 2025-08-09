import { NextRequest, NextResponse } from 'next/server';
import { JSDOM } from 'jsdom';

interface OGMetadata {
  title?: string;
  description?: string;
  image?: string;
  siteName?: string;
  url?: string;
  type?: string;
  favicon?: string;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
  }

  try {
    // Validate URL
    new URL(url);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
  }

  try {
    // Set up headers to mimic a real browser
    const headers = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive',
      'Upgrade-Insecure-Requests': '1',
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

    const response = await fetch(url, {
      headers,
      signal: controller.signal,
      redirect: 'follow'
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const dom = new JSDOM(html);
    const document = dom.window.document;

    const metadata: OGMetadata = {};

    // Helper function to get meta content
    const getMetaContent = (selector: string): string | null => {
      const element = document.querySelector(selector);
      return element?.getAttribute('content') || null;
    };

    // Helper function to get element content
    const getElementContent = (selector: string): string | null => {
      const element = document.querySelector(selector);
      return element?.textContent?.trim() || null;
    };

    // Helper function to get attribute
    const getElementAttribute = (selector: string, attribute: string): string | null => {
      const element = document.querySelector(selector);
      return element?.getAttribute(attribute) || null;
    };

    // Extract Open Graph tags
    metadata.title = getMetaContent('meta[property="og:title"]') || 
                     getMetaContent('meta[name="twitter:title"]') ||
                     getElementContent('title') ||
                     '';

    metadata.description = getMetaContent('meta[property="og:description"]') ||
                          getMetaContent('meta[name="twitter:description"]') ||
                          getMetaContent('meta[name="description"]') ||
                          '';

    metadata.image = getMetaContent('meta[property="og:image"]') ||
                     getMetaContent('meta[name="twitter:image"]') ||
                     getMetaContent('meta[name="twitter:image:src"]') ||
                     '';

    metadata.siteName = getMetaContent('meta[property="og:site_name"]') ||
                        getMetaContent('meta[name="application-name"]') ||
                        '';

    metadata.url = getMetaContent('meta[property="og:url"]') ||
                   getElementAttribute('link[rel="canonical"]', 'href') ||
                   url;

    metadata.type = getMetaContent('meta[property="og:type"]') || 'website';

    // Extract favicon
    let favicon = getElementAttribute('link[rel="icon"]', 'href') ||
                  getElementAttribute('link[rel="shortcut icon"]', 'href') ||
                  getElementAttribute('link[rel="apple-touch-icon"]', 'href') ||
                  '/favicon.ico';

    // Make favicon URL absolute
    if (favicon && !favicon.startsWith('http')) {
      const baseUrl = new URL(url);
      if (favicon.startsWith('//')) {
        favicon = baseUrl.protocol + favicon;
      } else if (favicon.startsWith('/')) {
        favicon = baseUrl.origin + favicon;
      } else {
        favicon = baseUrl.origin + '/' + favicon;
      }
    }
    metadata.favicon = favicon;

    // Make image URL absolute if it exists
    if (metadata.image && !metadata.image.startsWith('http')) {
      const baseUrl = new URL(url);
      if (metadata.image.startsWith('//')) {
        metadata.image = baseUrl.protocol + metadata.image;
      } else if (metadata.image.startsWith('/')) {
        metadata.image = baseUrl.origin + metadata.image;
      } else {
        metadata.image = baseUrl.origin + '/' + metadata.image;
      }
    }

    // Clean up and validate data
    metadata.title = metadata.title?.trim().substring(0, 200) || '';
    metadata.description = metadata.description?.trim().substring(0, 500) || '';
    metadata.siteName = metadata.siteName?.trim().substring(0, 100) || '';

    // Get domain name as fallback for site name
    if (!metadata.siteName) {
      try {
        const domain = new URL(url).hostname.replace('www.', '');
        metadata.siteName = domain.charAt(0).toUpperCase() + domain.slice(1);
      } catch (e) {
        metadata.siteName = 'External Site';
      }
    }

    return NextResponse.json(metadata, {
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=3600', // Cache for 1 hour
      },
    });

  } catch (error: any) {
    console.error('Error fetching OG metadata:', error);
    
    // Return fallback metadata
    const fallbackMetadata: OGMetadata = {
      title: 'External Article',
      description: 'Click to view the full article',
      siteName: new URL(url).hostname.replace('www.', ''),
      url: url,
      type: 'website'
    };

    return NextResponse.json(fallbackMetadata, {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=300', // Cache fallback for 5 minutes
      },
    });
  }
}