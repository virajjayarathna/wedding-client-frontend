import { MediaImage } from '@/components/media/media-image';
import styles from './book.module.css';

/**
 * What goes on the pages of the album, and how pages pair into leaves.
 *
 * A leaf is one sheet: a front face (seen on the right, before it is turned)
 * and a back face (seen on the left, after). The album is a stack of leaves
 * bound at the spine; turning a page carries one leaf over it (see leaf.tsx).
 *
 *  - Spread layout (≥ 768px): both sides of every leaf carry a page, so the
 *    reader sees a left and a right page at once, like an open album.
 *  - Single layout (phones): one page at a time, at the full width of the
 *    column; a turned page leaves to the left, so backs are plain paper —
 *    except the last, whose back is seen across the whole turn over the
 *    dark back board, so it carries the couple's monogram (a flyleaf).
 */

export type Face =
  | { kind: 'cover' }
  | { kind: 'backcover' }
  | { kind: 'endpaper' }
  | { kind: 'blank' }
  /** The last leaf of paper before the back board: a printed keepsake page, never left empty. */
  | { kind: 'flyleaf' }
  | { kind: 'title' }
  | { kind: 'verse'; lines: string[] }
  | { kind: 'closing' }
  | { kind: 'plate'; src: string; index: number };

export interface Leaf {
  front: Face;
  back: Face;
}

export interface BookCopy {
  firstName: string;
  secondName: string;
  monogram: string;
  dateLabel: string;
  yearLabel: string;
  /** The photograph set into the cover's window. */
  coverSrc: string | null;
}

const VERSES: string[][] = [
  ['Ours began with a smile,', 'grew through friendship,', 'and became forever.'],
  ['Every great story', 'begins with a single page —', 'and every page since', 'has had you on it.'],
  ['Some chapters we planned.', 'The best ones', 'simply happened.'],
];

/** A verse page after each run of this many photographs. */
const PLATES_PER_CHAPTER = 6;

/** Title, photographs (with a verse between runs), closing — in reading order. */
function contentFaces(images: string[]): Face[] {
  const faces: Face[] = [{ kind: 'title' }];
  images.forEach((src, i) => {
    if (i > 0 && i % PLATES_PER_CHAPTER === 0) {
      faces.push({ kind: 'verse', lines: VERSES[(i / PLATES_PER_CHAPTER - 1) % VERSES.length] });
    }
    faces.push({ kind: 'plate', src, index: i });
  });
  faces.push({ kind: 'closing' });
  return faces;
}

export function buildLeaves(images: string[], spread: boolean): Leaf[] {
  const content = contentFaces(images);

  if (!spread) {
    // Cover first; every page after it on a leaf of its own. The back cover
    // is the board left under the stack (see Book), not a leaf.
    const cover: Face = { kind: 'cover' };
    const fronts = [cover, ...content];
    return fronts.map((front, i) => ({
      front,
      back: { kind: front === cover ? 'endpaper' : i === fronts.length - 1 ? 'flyleaf' : 'blank' },
    }));
  }

  // Cover, the inside of the cover, the pages, the inside of the back cover
  // and the back cover, in pairs. The back cover must be the last back face.
  const faces: Face[] = [{ kind: 'cover' }, { kind: 'endpaper' }, ...content];
  if (faces.length % 2 === 0) faces.push({ kind: 'flyleaf' });
  faces.push({ kind: 'backcover' });
  const leaves: Leaf[] = [];
  for (let i = 0; i < faces.length; i += 2) leaves.push({ front: faces[i], back: faces[i + 1] });
  return leaves;
}

/** Faces that are part of the board (the cover), not paper. */
export function isBoard(face: Face): boolean {
  return face.kind === 'cover' || face.kind === 'backcover' || face.kind === 'endpaper';
}

// ── Ornaments ──────────────────────────────────────────────────────────────

function Flourish({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 14" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      <path d="M2 7h40M78 7h40" strokeLinecap="round" />
      <path d="M60 1.5c3.2 2.6 5 4.4 5 5.5s-1.8 2.9-5 5.5c-3.2-2.6-5-4.4-5-5.5s1.8-2.9 5-5.5z" fill="currentColor" stroke="none" />
      <circle cx="47" cy="7" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="73" cy="7" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The board's tooling: hinge groove, gilt rule, corner pieces, gems and studs. */
function CoverDecor() {
  return (
    <>
      <span className={styles.coverHinge} aria-hidden="true" />
      <span className={styles.coverFrame} aria-hidden="true" />
      <span className={`${styles.gilt} ${styles.giltCorners}`} aria-hidden="true" />
      <span className={`${styles.gem} ${styles.gemTl}`} aria-hidden="true" />
      <span className={`${styles.gem} ${styles.gemTr}`} aria-hidden="true" />
      <span className={`${styles.gem} ${styles.gemBl}`} aria-hidden="true" />
      <span className={`${styles.gem} ${styles.gemBr}`} aria-hidden="true" />
      <span className={`${styles.stud} ${styles.studLeft}`} aria-hidden="true" />
      <span className={`${styles.stud} ${styles.studRight}`} aria-hidden="true" />
    </>
  );
}

/** Embossed floral border printed on every paper page (drawn first, under the content). */
function PaperFrame() {
  return <span className={styles.paperFrame} aria-hidden="true" />;
}

// ── Faces ──────────────────────────────────────────────────────────────────

interface FaceProps {
  face: Face;
  copy: BookCopy;
  /** Page number printed at the foot, if any. */
  folio?: number;
  /** Load photographs. False for pages far from the open spread. */
  near: boolean;
}

export function FaceContent({ face, copy, folio, near }: FaceProps) {
  switch (face.kind) {
    case 'cover':
      return (
        <div className={styles.cover}>
          <CoverDecor />
          <div className={styles.coverBody}>
            <div className={styles.celestial} aria-hidden="true">
              <span className={`${styles.gilt} ${styles.moon}`} />
              <div className={styles.medallion}>
                {copy.coverSrc && near ? (
                  <MediaImage src={copy.coverSrc} alt="" fill loading="eager" sizes="(min-width: 768px) 180px, 36vw" className={styles.coverPhoto} />
                ) : (
                  <span className={styles.coverMonogram}>{copy.monogram}</span>
                )}
              </div>
              <span className={`${styles.gilt} ${styles.sun}`} />
            </div>
            <div className={styles.cartouche}>
              <div className={styles.namePlate}>
                <p className={styles.coverNames}>
                  {copy.firstName} <span className={styles.coverAmp}>&amp;</span> {copy.secondName}
                </p>
                {copy.dateLabel && <p className={styles.coverDate}>{copy.dateLabel}</p>}
              </div>
              <span className={`${styles.gilt} ${styles.cartoucheGilt}`} aria-hidden="true" />
            </div>
            <span className={`${styles.gilt} ${styles.emblem}`} aria-hidden="true" />
          </div>
        </div>
      );

    case 'backcover':
      return (
        <div className={styles.cover}>
          <CoverDecor />
          <div className={styles.coverBody}>
            <span className={styles.backMonogram}>{copy.monogram}</span>
            {copy.yearLabel && <p className={styles.backYear}>{copy.yearLabel}</p>}
            <span className={`${styles.gilt} ${styles.emblem}`} aria-hidden="true" />
          </div>
        </div>
      );

    case 'endpaper':
      return <div className={styles.endpaper} />;

    case 'blank':
      return (
        <div className={styles.paper}>
          <PaperFrame />
        </div>
      );

    case 'flyleaf':
      return (
        <div className={`${styles.paper} ${styles.textPage}`}>
          <PaperFrame />
          <span className={styles.flyleafWreath} aria-hidden="true">
            <span className={styles.titleMonogram}>{copy.monogram}</span>
          </span>
          <Flourish className={styles.flourish} />
          <p className={styles.flyleafScript}>with love</p>
          {copy.yearLabel && <p className={styles.titleDate}>{copy.yearLabel}</p>}
        </div>
      );

    case 'title':
      return (
        <div className={`${styles.paper} ${styles.textPage}`}>
          <PaperFrame />
          <span className={styles.titleMonogram}>{copy.monogram}</span>
          <p className={styles.titleLead}>The story of</p>
          <p className={styles.titleNames}>
            {copy.firstName}
            <span className={styles.titleAmp}>&amp;</span>
            {copy.secondName}
          </p>
          <Flourish className={styles.flourish} />
          {copy.dateLabel && <p className={styles.titleDate}>{copy.dateLabel}</p>}
          {folio !== undefined && <span className={styles.folio}>{folio}</span>}
        </div>
      );

    case 'verse':
      return (
        <div className={`${styles.paper} ${styles.textPage}`}>
          <PaperFrame />
          <Flourish className={styles.flourish} />
          <p className={styles.verse}>
            {face.lines.map((line, i) => (
              <span key={line} className={styles.verseLine}>
                {i === 0 ? <span className={styles.dropCap}>{line.charAt(0)}</span> : null}
                {i === 0 ? line.slice(1) : line}
              </span>
            ))}
          </p>
          <Flourish className={styles.flourish} />
          {folio !== undefined && <span className={styles.folio}>{folio}</span>}
        </div>
      );

    case 'closing':
      return (
        <div className={`${styles.paper} ${styles.textPage}`}>
          <PaperFrame />
          <p className={styles.closingScript}>…and so our story continues</p>
          <Flourish className={styles.flourish} />
          <p className={styles.verse}>
            <span className={styles.verseLine}>Thank you for being part of it.</span>
            <span className={styles.verseLine}>We can’t wait to celebrate with you.</span>
          </p>
          <p className={styles.closingNames}>
            {copy.firstName} &amp; {copy.secondName}
          </p>
          {folio !== undefined && <span className={styles.folio}>{folio}</span>}
        </div>
      );

    case 'plate':
      return (
        <div className={`${styles.paper} ${styles.platePage}`}>
          <PaperFrame />
          <figure className={styles.plate}>
            {near ? (
              <MediaImage
                src={face.src}
                alt=""
                fill
                // Only pages near the open spread render a photo at all, and
                // browsers skip lazy images on pages that are folded away — so eager.
                loading="eager"
                sizes="(min-width: 768px) 420px, 85vw"
                className={styles.plateImg}
              />
            ) : null}
          </figure>
          {folio !== undefined && <span className={styles.folio}>{folio}</span>}
        </div>
      );
  }
}
