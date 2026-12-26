// The banner page shown in place of a blocked site.

export {}; // makes this file an ES module, so its variables don't leak into the global scope

const QUOTES: { text: string; author: string }[] = [
  { text: "Kỷ luật là cầu nối giữa mục tiêu và thành tựu.", author: "Jim Rohn" },
  { text: "Đừng đếm ngày, hãy làm cho mỗi ngày đáng đếm.", author: "Muhammad Ali" },
  { text: "Thành công là tổng của những nỗ lực nhỏ, lặp lại mỗi ngày.", author: "Robert Collier" },
  { text: "Cách tốt nhất để bắt đầu là ngừng nói và bắt tay vào làm.", author: "Walt Disney" },
  { text: "Bạn không cần phải giỏi để bắt đầu, nhưng phải bắt đầu để trở nên giỏi.", author: "Zig Ziglar" },
  { text: "Tập trung là nói 'không' với hàng trăm ý tưởng hay khác.", author: "Steve Jobs" },
  { text: "Facebook vẫn sẽ ở đó. Cơ hội hôm nay thì không.", author: "Focus Blocker" },
  { text: "Một giờ tập trung sâu đáng giá hơn cả ngày làm việc lơ đãng.", author: "Focus Blocker" },
];

const quoteEl = document.querySelector<HTMLElement>("#quote");
const authorEl = document.querySelector<HTMLElement>("#author");
const countEl = document.querySelector<HTMLElement>("#count");
const nextBtn = document.querySelector<HTMLButtonElement>("#next");

let current = -1;
function showRandomQuote(): void {
  let i: number;
  do {
    i = Math.floor(Math.random() * QUOTES.length);
  } while (i === current); // never show the same quote twice in a row
  current = i;
  if (quoteEl) quoteEl.textContent = `“${QUOTES[i].text}”`;
  if (authorEl) authorEl.textContent = `— ${QUOTES[i].author}`;
}

// Count how many times you've been stopped today. storage.local stays on this machine.
async function bumpTodayCount(): Promise<void> {
  const today = new Date().toLocaleDateString("en-CA"); // "2026-12-05"
  const { stats } = (await chrome.storage.local.get("stats")) as {
    stats?: { date: string; count: number };
  };
  const count = stats?.date === today ? stats.count + 1 : 1; // reset when the day changes
  await chrome.storage.local.set({ stats: { date: today, count } });
  if (countEl) countEl.textContent = String(count);
}

nextBtn?.addEventListener("click", showRandomQuote);
showRandomQuote();
void bumpTodayCount();
