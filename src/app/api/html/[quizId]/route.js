export async function GET(request, { params }) {
  const { quizId } = params;


  try {
    const res = await fetch(`https://braintest.ir/api/quiz/${quizId}/html`);

    // اگر وضعیت موفق نبود، صراحتاً ارور بده
    if (!res.ok) {
      throw new Error(`خطا در دریافت HTML: status ${res.status}`);
    }

    const html = await res.text();

    return new Response(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (error) {
    console.error("❌ Error in /api/html/[quizId]:", error);
    return new Response("خطا در دریافت HTML", { status: 500 });
  }
}


