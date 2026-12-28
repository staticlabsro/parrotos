// Two honest ways to run Statsparrot: the binary you host, and the managed
// cloud that is still in early access. This replaces the template's per-ticket
// pricing table; the product has no seat pricing to show.

import { useState } from "react";
import { GITHUB_URL, INSTALL_COMMAND, LICENSE_URL, LOCAL_URL } from "../site";

export function Deploy({ onJoin }: { onJoin: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="msp-section ss-deploy-sec" id="deploy" data-sec="deploy" aria-labelledby="ss-deploy-title">
      <div className="msp-wrap ss-deploy-wrap">
        <p className="msp-eyebrow">
          <span className="ss-bud" aria-hidden="true">
            ✳
          </span>
          Run it your way
        </p>
        <h2 className="msp-title msp-rise" id="ss-deploy-title">
          <span className="msp-title-a">Yours to host.</span>{" "}
          <span className="msp-title-b">Yours to inspect.</span>
        </h2>
        <p className="msp-sub msp-rise ss-deploy-sub">
          One binary with DuckDB inside, or a managed workspace. Both run the same app, the same
          metrics files and the same queries.
        </p>
        <div className="ss-deploy">
          <article className="ss-plan msp-rise">
            <div className="ss-plan-head">
              <span className="ss-plan-kicker">Self-hosted</span>
              <p className="ss-plan-price">
                <b>Free</b>
                <span>Apache-2.0</span>
              </p>
              <p className="ss-plan-text">
                Install on your laptop or a Linux box, point it at a warehouse, and keep every byte on
                infrastructure you control.
              </p>
            </div>
            <button type="button" className="ss-install" onClick={copy} aria-label="Copy the install command">
              <code>{INSTALL_COMMAND}</code>
              <span data-copied={copied ? "" : undefined}>{copied ? "Copied" : "Copy"}</span>
            </button>
            <ul className="ss-plan-list">
              <li>macOS arm64 and Linux amd64 binaries</li>
              <li>DuckDB, Postgres, Snowflake, BigQuery, ClickHouse, S3 and more</li>
              <li>Metrics, dashboards and questions stored as files in git</li>
              <li>Bring your own model endpoint for the agent</li>
            </ul>
            <div className="ss-plan-actions">
              <a className="ss-btn ss-btn--solid" href={LOCAL_URL} target="_blank" rel="noreferrer">
                Read the install guide
                <span aria-hidden="true">→</span>
              </a>
              <a className="ss-btn ss-btn--ghost" href={LICENSE_URL} target="_blank" rel="noreferrer">
                License
              </a>
            </div>
          </article>

          <article className="ss-plan ss-plan--cloud msp-rise">
            <div className="ss-plan-art" aria-hidden="true">
              {/* Managed cloud: the warehouse feeds one workspace we run, and the
                  answer comes back as a live tile. Drawn inline so it stays crisp
                  at every width and keeps the page's line-art look. */}
              <svg
                className="ss-cloud-svg"
                viewBox="0 0 560 160"
                preserveAspectRatio="xMidYMid slice"
                focusable="false"
              >
                <defs>
                  <pattern id="ssc-dots" width="18" height="18" patternUnits="userSpaceOnUse">
                    <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.18)" />
                  </pattern>
                  <radialGradient id="ssc-fade" cx="48%" cy="42%" r="66%">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
                    <stop offset="0.6" stopColor="#fff" stopOpacity="0.3" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                  </radialGradient>
                  <mask id="ssc-dotmask">
                    <rect width="560" height="160" fill="url(#ssc-fade)" />
                  </mask>
                  <filter id="ssc-glow" x="-70%" y="-70%" width="240%" height="240%">
                    <feGaussianBlur stdDeviation="14" />
                  </filter>
                </defs>

                <rect width="560" height="160" fill="url(#ssc-dots)" mask="url(#ssc-dotmask)" />
                <path d="M-30 158C120 106 440 106 590 158" fill="none" stroke="rgba(255,255,255,0.06)" />
                <path d="M-30 178C120 126 440 126 590 178" fill="none" stroke="rgba(255,255,255,0.04)" />

                <path className="ss-cloud-link" d="M130 78H248" stroke="rgba(255,255,255,0.2)" />
                <path className="ss-cloud-link" d="M304 78H346" stroke="rgba(255,255,255,0.2)" />

                <circle cx="276" cy="78" r="64" fill="none" stroke="rgba(255,255,255,0.08)" />
                <circle
                  cx="276"
                  cy="78"
                  r="46"
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeDasharray="2 6"
                />
                <circle cx="310.5" cy="49.2" r="2.2" fill="#4cc2ff" />
                <circle cx="276" cy="78" r="34" fill="#30a9eb" opacity="0.4" filter="url(#ssc-glow)" />

                <g>
                  <rect x="86" y="56" width="44" height="44" rx="12" fill="#1b1e22" stroke="rgba(255,255,255,0.12)" />
                  <g fill="none" stroke="#c3c8cf" strokeWidth="1.5" strokeLinecap="round">
                    <ellipse cx="108" cy="70" rx="9.5" ry="3.6" />
                    <path d="M98.5 70v16c0 2 4.3 3.6 9.5 3.6s9.5-1.6 9.5-3.6V70" />
                    <path d="M98.5 78c0 2 4.3 3.6 9.5 3.6s9.5-1.6 9.5-3.6" />
                  </g>
                </g>

                <g>
                  <svg x="248" y="50" width="56" height="56" viewBox="0 0 161 161" fill="none">
                    <rect width="161" height="161" rx="31" fill="url(#paint0_radial_92_13)"/>
                    <path d="M73.3125 19.381H87.6875V26.5715H73.3125V19.381ZM80.5 26.5715H94.875V33.7619H80.5V26.5715ZM58.9375 33.7619H102.062V40.9524H58.9375V33.7619ZM51.75 40.9524H109.25V48.1429H51.75V40.9524ZM44.5625 48.1429H87.6875V62.5238H44.5625V48.1429ZM102.062 48.1429H109.25V62.5238H102.062V48.1429ZM44.5625 62.5238H109.25V69.7143H44.5625V62.5238ZM44.5625 69.7143H94.875V76.9048H44.5625V69.7143ZM102.062 69.7143H109.25V76.9048H102.062V69.7143ZM44.5625 76.9048H58.9375V84.0953H44.5625V76.9048ZM80.5 76.9048H116.438V84.0953H80.5V76.9048ZM44.5625 84.0953H51.75V91.2857H44.5625V84.0953ZM87.6875 84.0953H123.625V98.4762H87.6875V84.0953ZM80.5 98.4762H123.625V105.667H80.5V98.4762ZM73.3125 105.667H116.438V112.857H73.3125V105.667ZM66.125 112.857H109.25V120.048H66.125V112.857Z" fill="#9B4DFF"/>
                    <path d="M87.6875 48.1428H94.875V55.3333H87.6875V48.1428Z" fill="white"/>
                    <path d="M94.875 48.1428H102.062V55.3333H94.875V48.1428ZM87.6875 55.3333H102.062V62.5238H87.6875V55.3333Z" fill="black"/>
                    <path d="M109.25 48.1428H123.625V55.3333H109.25V48.1428ZM109.25 55.3333H130.812V62.5238H109.25V55.3333ZM109.25 62.5238H138V69.7143H109.25V62.5238ZM123.625 69.7143H138V76.9047H123.625V69.7143ZM130.812 76.9047H138V84.0952H130.812V76.9047ZM37.375 120.048H44.5625V127.238H37.375V120.048ZM73.3125 120.048H80.5V127.238H73.3125V120.048ZM94.875 120.048H102.062V127.238H94.875V120.048ZM30.1875 127.238H37.375V134.429H30.1875V127.238ZM66.125 127.238H80.5V134.429H66.125V127.238ZM87.6875 127.238H102.062V134.429H87.6875V127.238Z" fill="#FF8000"/>
                    <path d="M94.875 69.7142H102.062V76.9047H94.875V69.7142ZM37.375 98.4761H44.5625V105.667H37.375V98.4761ZM30.1875 105.667H44.5625V112.857H30.1875V105.667ZM23 112.857H51.75V120.048H23V112.857ZM23 120.048H37.375V127.238H23V120.048ZM23 127.238H30.1875V134.429H23V127.238Z" fill="#FF00D5"/>
                    <path d="M109.25 69.7142H123.625V76.9047H109.25V69.7142ZM116.438 76.9047H123.625V84.0952H116.438V76.9047Z" fill="#FFA64D"/>
                    <path d="M58.9375 76.9048H80.5V84.0953H58.9375V76.9048ZM51.75 84.0953H87.6875V91.2857H51.75V84.0953ZM44.5625 91.2857H87.6875V98.4762H44.5625V91.2857ZM44.5625 98.4762H80.5V105.667H44.5625V98.4762ZM44.5625 105.667H73.3125V112.857H44.5625V105.667ZM51.75 112.857H66.125V120.048H51.75V112.857Z" fill="#6B00FF"/>
                    <rect x="40.7578" y="133.944" width="87.9412" height="6.78652" fill="url(#paint1_linear_92_13)"/>
                    <defs>
                    <radialGradient id="paint0_radial_92_13" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(80.5 80.5) rotate(89.6745) scale(88.0014)">
                    <stop stopColor="#580705"/>
                    <stop offset="1"/>
                    </radialGradient>
                    <linearGradient id="paint1_linear_92_13" x1="40.7578" y1="137.337" x2="128.699" y2="137.337" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FF00D5"/>
                    <stop offset="0.346154" stopColor="#9B4DFF"/>
                    <stop offset="0.682692" stopColor="#FF8000"/>
                    <stop offset="0.995192" stopColor="#FFA64D"/>
                    </linearGradient>
                    </defs>
                  </svg>
                  <rect
                    x="248.5"
                    y="50.5"
                    width="55"
                    height="55"
                    rx="10.5"
                    fill="none"
                    stroke="rgba(255,255,255,0.2)"
                  />
                </g>

                <g>
                  <rect x="346" y="42" width="140" height="72" rx="12" fill="rgba(30,33,37,0.94)" stroke="rgba(255,255,255,0.1)" />
                  <text className="ssc-label" x="360" y="60">Weekly revenue</text>
                  <text className="ssc-value" x="360" y="80">$412.9k</text>
                  <text className="ssc-delta" x="360" y="93">+18.4%</text>
                  <path d="M360 105h112" stroke="rgba(255,255,255,0.07)" />
                  <path
                    d="M360 102C378 95 392 101 410 91S442 83 472 86"
                    fill="none"
                    stroke="#30a9eb"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </g>
              </svg>
            </div>
            <div className="ss-plan-head">
              <span className="ss-plan-kicker">
                Cloud <i>Early access</i>
              </span>
              <p className="ss-plan-price">
                <b>Managed</b>
                <span>waitlist open</span>
              </p>
              <p className="ss-plan-text">
                We run the container, Postgres and the scheduler. You get the same workspace, with
                SSO and a private network path to your warehouse.
              </p>
            </div>
            <ul className="ss-plan-list">
              <li>OIDC sign-in and per-project roles</li>
              <li>Scheduled answers and emailed reports</li>
              <li>One container, or run the compose file yourself</li>
              <li>Your warehouse credentials stay encrypted at rest</li>
            </ul>
            <div className="ss-plan-actions">
              <button type="button" className="ss-btn ss-btn--solid" onClick={onJoin}>
                Join the early access list
                <span aria-hidden="true">→</span>
              </button>
              <a className="ss-btn ss-btn--ghost" href={GITHUB_URL} target="_blank" rel="noreferrer">
                Source
              </a>
            </div>
          </article>
        </div>
        <p className="ss-deploy-note">
          No seats, no ticket counters, no card. The source is on GitHub, and the cloud is small on
          purpose while we finish it.
        </p>
      </div>
    </section>
  );
}
