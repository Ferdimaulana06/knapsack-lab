import { useMemo, useState, type JSX } from "react";
import { Callout } from "../components/Callout";
import { formatKnapsackError } from "../content/strings";
import { KnapsackError } from "../core/errors";
import { LIMITS } from "../core/limits";
import {
  getSeededChallenges,
  parseCtfCiphertext,
  parseCtfPublicKey,
  selectCtfMethod,
  verifyCandidateByReencryption,
} from "./ctf-model";
import { useAttackWorker } from "./useAttackWorker";

export function CtfSandbox(): JSX.Element {
  const challenges = useMemo(() => getSeededChallenges(), []);
  const [pubText, setPubText] = useState("34, 51, 58, 55, 22");
  const [cipherText, setCipherText] = useState("147");
  const [candidate, setCandidate] = useState("");
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const worker = useAttackWorker();

  const parsed = useMemo(() => {
    try {
      const publicKey = parseCtfPublicKey(pubText);
      const ciphertext = parseCtfCiphertext(cipherText);
      const method = selectCtfMethod(publicKey.length);
      return { ok: true as const, publicKey, ciphertext, method };
    } catch (err) {
      const msg =
        err instanceof KnapsackError
          ? formatKnapsackError(err.code, err.message)
          : "Masukan CTF tidak valid.";
      return { ok: false as const, error: msg };
    }
  }, [pubText, cipherText]);

  const handleSolve = () => {
    if (!parsed.ok) return;
    if (parsed.method === "bruteForce") {
      worker.start({
        type: "start",
        job: "bruteForce",
        params: {
          publicKey: parsed.publicKey,
          ciphertext: parsed.ciphertext,
          maxN: LIMITS.DEFAULT_BRUTE_FORCE_N,
        },
      });
    } else if (parsed.method === "mitm") {
      worker.start({
        type: "start",
        job: "mitm",
        params: {
          publicKey: parsed.publicKey,
          ciphertext: parsed.ciphertext,
          maxN: LIMITS.MAX_MITM_N,
        },
      });
    }
  };

  const handleSolveLll = () => {
    if (!parsed.ok) return;
    worker.start({
      type: "start",
      job: "lll",
      params: {
        publicKey: parsed.publicKey,
        target: parsed.ciphertext,
        maxN: LIMITS.MAX_LLL_N,
      },
    });
  };

  const handleVerifyCandidate = () => {
    if (!parsed.ok) return;
    const ok = verifyCandidateByReencryption(candidate.trim(), parsed.publicKey, parsed.ciphertext);
    setVerifyMsg(
      ok
        ? "Benar! Mengenkripsi ulang kandidat menghasilkan ciphertext yang sama."
        : "Belum cocok: hasil enkripsi ulang kandidat tidak sama dengan ciphertext.",
    );
  };

  return (
    <section className="kl-card" aria-label="CTF Sandbox Knapsack">
      <h3>CTF Sandbox: Pecahkan Kunci Publik &amp; Ciphertext</h3>

      <p className="edu-banner" role="note">
        <strong>Hanya untuk belajar.</strong> Merkle–Hellman sudah terbukti tidak aman. Jangan
        masukkan data rahasia.
      </p>

      <div className="kl-card">
        <h4>Mode Tantangan (Seed Deterministik)</h4>
        <div className="kl-actions-row">
          {challenges.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className="kl-btn"
              onClick={() => {
                setPubText(ch.publicKey.map((x) => x.toString()).join(", "));
                setCipherText(ch.ciphertext.toString());
                setCandidate("");
                setVerifyMsg(null);
              }}
            >
              {ch.label}
            </button>
          ))}
        </div>
      </div>

      <div className="kl-field">
        <label htmlFor="ctf-pub">
          Kunci Publik B (maks {LIMITS.MAX_CTF_ELEMENTS} elemen, ≤ {LIMITS.MAX_CTF_DIGITS} digit)
        </label>
        <textarea
          id="ctf-pub"
          className="kl-input"
          rows={3}
          value={pubText}
          onChange={(e) => setPubText(e.target.value)}
        />
      </div>

      <div className="kl-field">
        <label htmlFor="ctf-c">Ciphertext C</label>
        <input
          id="ctf-c"
          className="kl-input"
          type="text"
          inputMode="numeric"
          value={cipherText}
          onChange={(e) => setCipherText(e.target.value)}
        />
      </div>

      {!parsed.ok && (
        <div className="kl-player-narration" role="alert">
          <p className="kl-feedback-bad">{parsed.error}</p>
        </div>
      )}

      {parsed.ok && (
        <>
          <p className="mono">
            n = {parsed.publicKey.length} · Metode otomatis:{" "}
            <strong>
              {parsed.method === "bruteForce"
                ? "Brute Force (n ≤ 22)"
                : parsed.method === "mitm"
                  ? "Meet-in-the-Middle (22 < n ≤ 36)"
                  : "Memerlukan Lattice/LLL (n > 36 — belum tersedia)"}
            </strong>
          </p>

          {parsed.method === "latticeRequired" ? (
            <Callout variant="perhatikan" title="Memerlukan Serangan Lattice (n > 36)">
              <p>
                Untuk n &gt; {LIMITS.MAX_MITM_N}, Brute Force dan Meet-in-the-Middle tidak lagi
                praktis di browser dan memerlukan reduksi lattice (LLL), yang belum
                diimplementasikan di sandbox ini.
              </p>
            </Callout>
          ) : (
            <div className="kl-actions-row">
              <button
                type="button"
                className="kl-btn kl-btn-primary"
                disabled={worker.state.running}
                onClick={handleSolve}
              >
                Jalankan Solver Worker
              </button>
              {parsed.publicKey.length <= LIMITS.MAX_LLL_N && (
                <button
                  type="button"
                  className="kl-btn"
                  disabled={worker.state.running}
                  onClick={handleSolveLll}
                >
                  Jalankan LLL (Lattice)
                </button>
              )}
              {worker.state.running && (
                <button type="button" className="kl-btn" onClick={worker.cancel}>
                  Batal
                </button>
              )}
            </div>
          )}

          {worker.state.lastResult && worker.state.lastResult.solutions && (
            <div className="kl-player-narration" role="status">
              <p className="kl-feedback-ok">
                Metode: <code>{worker.state.lastResult.job}</code> · Operasi:{" "}
                {worker.state.lastResult.operations.toString()} · Waktu:{" "}
                {worker.state.lastResult.elapsedMs} ms
              </p>
              <p className="mono">
                Solusi bit:{" "}
                <strong>
                  {worker.state.lastResult.solutions.length > 0
                    ? worker.state.lastResult.solutions.join(", ")
                    : "(tidak ditemukan)"}
                </strong>
              </p>
            </div>
          )}

          <div className="kl-card">
            <div className="kl-field">
              <label htmlFor="ctf-cand">
                Verifikasi jawaban kandidat (diuji dengan mengenkripsi ulang):
              </label>
              <input
                id="ctf-cand"
                className="kl-input"
                type="text"
                placeholder={`bit sepanjang ${parsed.publicKey.length}`}
                value={candidate}
                onChange={(e) => setCandidate(e.target.value)}
              />
            </div>
            <button type="button" className="kl-btn" onClick={handleVerifyCandidate}>
              Periksa dengan Enkripsi Ulang
            </button>
            {verifyMsg && (
              <p className="kl-numview-label" role="status">
                {verifyMsg}
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
}
