import { BlogPostItem, MonthGroup } from '../types';

export const POLISH_MONTHS_NOMINATIVE: { [key: number]: string } = {
  1: 'Styczeń',
  2: 'Luty',
  3: 'Marzec',
  4: 'Kwiecień',
  5: 'Maj',
  6: 'Czerwiec',
  7: 'Lipiec',
  8: 'Sierpień',
  9: 'Wrzesień',
  10: 'Październik',
  11: 'Listopad',
  12: 'Grudzień',
};

export const POLISH_MONTHS_GENITIVE: { [key: number]: string } = {
  1: 'stycznia',
  2: 'lutego',
  3: 'marca',
  4: 'kwietnia',
  5: 'maja',
  6: 'czerwca',
  7: 'lipca',
  8: 'sierpnia',
  9: 'września',
  10: 'października',
  11: 'listopada',
  12: 'grudnia',
};

/**
 * Generates exactly 365 blog post items starting from December 25
 * through December 24 (a full 365-day cycle without year numbers).
 */
export function generateInitial365Posts(): BlogPostItem[] {
  const posts: BlogPostItem[] = [];
  // Use a non-leap base year internally for calendar math
  const startDate = new Date(2025, 11, 25); // 25 December

  for (let i = 0; i < 365; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);

    const dayNumber = i + 1;
    const day = currentDate.getDate();
    const month = currentDate.getMonth() + 1; // 1-12

    const mm = month.toString().padStart(2, '0');
    const dd = day.toString().padStart(2, '0');
    const dateStr = `${mm}-${dd}`;

    const monthGenitive = POLISH_MONTHS_GENITIVE[month];
    const monthNominative = POLISH_MONTHS_NOMINATIVE[month];

    const dayMonthLabel = `${day} ${monthGenitive}`;

    posts.push({
      id: `day-${dayNumber}`,
      dayNumber,
      dateStr,
      dayMonthLabel,
      monthName: monthNominative,
      monthIndex: month,
      read: false,
      corrected: false,
      title: `Wpis #${dayNumber} (${dayMonthLabel})`,
      notes: '',
      url: '',
    });
  }

  return posts;
}

/**
 * Group posts by chronological month segments across the 365-day cycle
 */
export function groupPostsByMonth(posts: BlogPostItem[]): MonthGroup[] {
  const groupsMap = new Map<string, MonthGroup>();

  posts.forEach((post) => {
    // For December 25-31 (days 1-7) vs December 1-24 (end of cycle)
    let monthKey = post.monthName;
    if (post.dayNumber <= 7 && post.monthName === 'Grudzień') {
      monthKey = 'Grudzień (początek)';
    } else if (post.dayNumber >= 342 && post.monthName === 'Grudzień') {
      monthKey = 'Grudzień (koniec)';
    }

    if (!groupsMap.has(monthKey)) {
      groupsMap.set(monthKey, {
        monthKey,
        monthName: post.monthName,
        items: [],
        readCount: 0,
        correctedCount: 0,
        total: 0,
      });
    }

    const group = groupsMap.get(monthKey)!;
    group.items.push(post);
    group.total += 1;
    if (post.read) group.readCount += 1;
    if (post.corrected) group.correctedCount += 1;
  });

  return Array.from(groupsMap.values());
}

/**
 * Returns today's matching post ID based on current day and month
 */
export function getTodayPostId(posts: BlogPostItem[]): string | null {
  const today = new Date();
  const mm = (today.getMonth() + 1).toString().padStart(2, '0');
  const dd = today.getDate().toString().padStart(2, '0');
  const targetStr = `${mm}-${dd}`;

  const found = posts.find((p) => p.dateStr === targetStr);
  return found ? found.id : null;
}
