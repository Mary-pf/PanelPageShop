// app/api/page/route.js

export async function GET() {
    const res = await fetch('https://parspack.com/');
    const html = await res.text()
  
    return new Response(html, {
      headers: {
        'Content-Type': 'text/html'
      }
    });
  }
  