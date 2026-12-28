import styles from "./ip-address-format-compare.module.css";

const wrongRows = [
  { values: ["hashed IP"], note: "Not plain text" },
  { values: ["192.0.2.1, 198.51.100.4"], note: "Multiple IPs" },
  { values: ["N/A", "example.com"], note: "Not an IP" },
  {
    values: ["192.0.2.1:8080", "192.0.2.xxx", "[2001:db8::1]"],
    note: "Port / masked / brackets",
  },
] as const;

const rightChecks = [
  "Unhashed plain text",
  "1 IP per row",
  "Customer device IP (not server IP)",
] as const;

export function IpAddressFormatCompare() {
  return (
    <figure className={styles.figure}>
      <p className={styles.label}>IP address format</p>
      <div className={styles.panels}>
        <section className={`${styles.panel} ${styles.wrong}`} aria-labelledby="ip-format-wrong">
          <p id="ip-format-wrong" className={styles.panelTitle}>
            Wrong
          </p>
          <ul className={styles.rows}>
            {wrongRows.map((row) => (
              <li key={row.note} className={styles.row}>
                <div className={styles.values}>
                  {row.values.map((value) => (
                    <span key={value} className={styles.value}>
                      {value}
                    </span>
                  ))}
                </div>
                <p className={styles.note}>{row.note}</p>
              </li>
            ))}
          </ul>
        </section>
        <section className={`${styles.panel} ${styles.right}`} aria-labelledby="ip-format-right">
          <p id="ip-format-right" className={styles.panelTitle}>
            Right
          </p>
          <div className={styles.pills}>
            <span className={styles.pill}>192.0.2.1</span>
            <span className={styles.or}>or</span>
            <span className={styles.pill}>2001:db8::1</span>
          </div>
          <ul className={styles.checks}>
            {rightChecks.map((item) => (
              <li key={item}>
                <span className={styles.check} aria-hidden="true">
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
      <figcaption className={styles.caption}>
        Offline conversion imports need one unhashed customer device IP per row, in standard IPv4 or IPv6 form. Hashed values, proxy lists, placeholders, ports, brackets, and masked characters trigger the Fix IP Address Format alert.
      </figcaption>
    </figure>
  );
}
