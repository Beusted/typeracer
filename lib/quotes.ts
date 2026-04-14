export interface Quote {
  text: string;
  author: string;
}

const quotes: Quote[] = [
  {
    text: "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.",
    author: "Pangram"
  },
  {
    text: "To be or not to be, that is the question. Whether tis nobler in the mind to suffer the slings and arrows of outrageous fortune.",
    author: "William Shakespeare"
  },
  {
    text: "It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness.",
    author: "Charles Dickens"
  },
  {
    text: "All happy families are alike; each unhappy family is unhappy in its own way.",
    author: "Leo Tolstoy"
  },
  {
    text: "It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.",
    author: "Jane Austen"
  },
  {
    text: "Call me Ishmael. Some years ago, never mind how long precisely, having little money in my purse, I thought I would sail about a little.",
    author: "Herman Melville"
  },
  {
    text: "The only way to do great work is to love what you do. If you have not found it yet, keep looking. Do not settle.",
    author: "Steve Jobs"
  },
  {
    text: "In the beginning God created the heavens and the earth. Now the earth was formless and empty, darkness was over the surface of the deep.",
    author: "Genesis"
  },
];

export function getRandomQuote(): Quote {
  return quotes[Math.floor(Math.random() * quotes.length)];
}
