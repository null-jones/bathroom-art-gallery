import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {displayTitle, useCollection} from '@site/src/lib/collection';
import styles from './rooms.module.css';

export default function Coins() {
  const {coinCase, objects} = useCollection();
  const records = new Map(objects.map((o) => [o.slug, o]));
  const images = useBaseUrl('/img/collection/');
  const pieces = coinCase.rows.flatMap((row) => row.pieces);
  return (
    <Layout title={coinCase.title} description="The coins and tokens of the Wellner and Gini collections.">
      <main className={`jw-wide ${styles.page}`}>
        <p className="jw-kicker">South wall　 /　 {pieces.length} coins and tokens</p>
        <h1>{coinCase.title}</h1>
        <p>{records.get(pieces[0][0]).credit_line}</p>
        <p>{coinCase.intro} Select a piece for its history and sources.</p>
        {coinCase.rows.map((row, i) => (
          <section className={styles.row} key={row.title}>
            <div>
              <p className="jw-kicker">Row 0{i + 1}</p>
              <h2>{row.title}</h2>
              <p>{row.text}</p>
            </div>
            <div className={styles.coins}>
              {row.pieces.map(([slug]) => {
                const work = records.get(slug);
                return (
                  <Link key={slug} to={`/collection/${slug}`}>
                    <img loading="lazy" src={images + work.image} alt={work.image_alt} />
                    <strong>{displayTitle(work).replace(/^\[|\]$/g, '')}</strong>
                    <span>{work.date}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
        <Link className="jw-pill" to="/gallery?work=coin-case">Find the case in 3D →</Link>
      </main>
    </Layout>
  );
}
