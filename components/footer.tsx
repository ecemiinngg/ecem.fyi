import Link from "next/link";
import Placeholder from "@/components/editorial/placeholder";
import { GithubIcon, LinkedinIcon } from "@/components/icons";

const confetti = [
  { shape: "dot", top: "10%", left: "4%", size: 14 },
  { shape: "dot", top: "28%", left: "12%", size: 7 },
  { shape: "square", top: "18%", left: "22%", size: 11, rotate: 18 },
  { shape: "ring", top: "62%", left: "7%", size: 16 },
  { shape: "dot", top: "78%", left: "16%", size: 8 },
  { shape: "square", top: "44%", left: "18%", size: 8, rotate: -22 },
  { shape: "dot", top: "14%", left: "86%", size: 18 },
  { shape: "square", top: "26%", left: "74%", size: 12, rotate: 28 },
  { shape: "dot", top: "48%", left: "92%", size: 8 },
  { shape: "ring", top: "70%", left: "80%", size: 20 },
  { shape: "square", top: "82%", left: "68%", size: 9, rotate: 12 },
  { shape: "dot", top: "88%", left: "40%", size: 10 },
  { shape: "dot", top: "8%", left: "48%", size: 6 },
  { shape: "square", top: "72%", left: "48%", size: 13, rotate: -16 },
  { shape: "dot", top: "36%", left: "96%", size: 5 },
];

export default function Footer() {
  return (
    <footer id="connect" className="connect">
      <div className="connect-confetti" aria-hidden="true">
        {confetti.map((piece, index) => (
          <span
            key={index}
            data-shape={piece.shape}
            style={{
              top: piece.top,
              left: piece.left,
              width: piece.size,
              height: piece.size,
              transform: piece.rotate ? `rotate(${piece.rotate}deg)` : undefined,
            }}
          />
        ))}
      </div>
      <div className="site-shell connect-inner">
        <h2>
          Let’s
          <em>connect</em>
        </h2>
        <div className="connect-links">
          <div>
            <p className="connect-label">Email</p>
            <Placeholder label="Placeholder — email">
              Add the address that should appear here.
            </Placeholder>
          </div>
          <div>
            <p className="connect-label">Socials</p>
            <div className="connect-socials">
              <Link href="https://www.linkedin.com/in/ecembircan/" target="_blank" rel="noopener noreferrer">
                <LinkedinIcon className="size-4" aria-hidden="true" /> LinkedIn
                <span className="sr-only"> (opens in a new tab)</span>
              </Link>
              <Link href="https://github.com/ecemiinngg" target="_blank" rel="noopener noreferrer">
                <GithubIcon className="size-4" aria-hidden="true" /> GitHub
                <span className="sr-only"> (opens in a new tab)</span>
              </Link>
            </div>
          </div>
          <div>
            <p className="connect-label">Now</p>
            <a href="https://usehardal.com" target="_blank" rel="noopener noreferrer">
              Product Marketing & Analytics Expert at Hardal
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
      <div className="site-shell">
        <p className="connect-colophon">ecem.fyi · Ecem Uğurlu · Issue no. 01</p>
      </div>
    </footer>
  );
}
