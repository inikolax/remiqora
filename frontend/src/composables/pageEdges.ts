/**
 * The horizontal edges every page shares: the header, the page, the footer, the player and the workspaces' top bars.
 * The whole window, however wide, with side padding that grows with it: 16 / 24 / 32 / 40 / 48 px (from sm, 2xl,
 * 2400 and 3200 px). One width everywhere, so the brand and the tools never move from page to page.
 * The last two breakpoints are in rem like Tailwind's own: one in px is sorted before them and loses to 2xl.
 */
export const PAGE_EDGES = 'px-4 sm:px-6 2xl:px-8 min-[150rem]:px-10 min-[200rem]:px-12'
