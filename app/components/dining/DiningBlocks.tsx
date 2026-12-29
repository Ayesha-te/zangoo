import type { ReactNode } from "react";
import type { DiningBlock } from "@/app/data/diningProducts";
import styles from "./dining.module.css";

/** "**bold** text" → text with <strong> parts. */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part.replace(/\*\*/g, ""),
      )}
    </>
  );
}

/** Document text as written: sub-headings, paragraphs, lists and tables. */
export function DiningBlocks({ blocks, headingLevel = 3 }: { blocks: DiningBlock[]; headingLevel?: 3 | 4 }) {
  const Heading = headingLevel === 3 ? "h3" : "h4";
  const nodes: ReactNode[] = blocks.map((block, index) => {
    if (block.t === "h") return <Heading className={styles.blockHeading} key={index}>{block.text}</Heading>;
    if (block.t === "p") return <p key={index}><RichText text={block.text} /></p>;
    if (block.t === "ul")
      return (
        <ul className={styles.blockList} key={index}>
          {block.items.map((item) => (
            <li key={item}><RichText text={item} /></li>
          ))}
        </ul>
      );
    const [head, ...rows] = block.rows;
    return (
      <div className={styles.tableWrap} key={index}>
        <table className={styles.table}>
          <thead>
            <tr>{head.map((cell, cellIndex) => <th scope="col" key={cellIndex}>{cell}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (cellIndex === 0 ? <th scope="row" key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  });
  return <div className={styles.blocks}>{nodes}</div>;
}
