// app/not-found.js
import Link from "next/link";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.container404}>
      <div className={styles.scene}>
        <div className={styles.cube}>
          {["front", "back", "right", "left", "top", "bottom"].map((face) => (
            <div key={face} className={`${styles.cubeFace} ${styles[face]}`}>
              404
            </div>
          ))}
        </div>
      </div>

      <div className={styles.message}>
        <h1>این مسیر به جایی نمی‌رسه...</h1>
        <p>
          صفحه‌ای که به دنبالش بودی وجود نداره یا منتقل شده.
          اما نگران نباش، هر مسیری هرچند اشتباه، می‌تونه بخشی از سفر ما باشه.
        </p>

        <div className={styles.btns}>
          <Link href="/dashboard" className="btn btn-light">
            بازگشت به خانه
          </Link>
          <Link href="/articles" className="btn btn-outline-light">
            مقالات
          </Link>
        </div>

        <div className={styles.quote}>
          «گاهی گم‌ شدن بهترین راه برای پیدا کردن خود فرده.»
        </div>
      </div>
    </div>
  );
}
