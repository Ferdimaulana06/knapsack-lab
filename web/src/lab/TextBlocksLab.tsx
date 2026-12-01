import { useMemo, useState, type JSX } from "react";
import { Callout } from "../components/Callout";
import { NumberView } from "../components/NumberView";
import { formatKnapsackError } from "../content/strings";
import { KnapsackError } from "../core/errors";
import { LIMITS } from "../core/limits";
import { makePublicKey } from "../core/merkle-hellman";
import { decryptText, encryptText, splitBlocks, textToBits } from "../core/textcodec";

const W_DEMO = [2n, 3n, 7n, 14n, 30n] as const;
const Q_DEMO = 61n;
const R_DEMO = 17n;

export function TextBlocksLab(): JSX.Element {
  const [text, setText] = useState("Hi");
  const publicKey = useMemo(() => makePublicKey(W_DEMO, Q_DEMO, R_DEMO).result, []);

  const computed = useMemo(() => {
    try {
      const { bits, byteLength } = textToBits(text);
      const blocks = splitBlocks(bits, publicKey.length);
      const enc = encryptText(text, publicKey);
      const recovered = decryptText(enc.ciphertexts, enc.byteLength, W_DEMO, Q_DEMO, R_DEMO);
      return {
        ok: true as const,
        bits,
        byteLength,
        blocks,
        ciphertexts: enc.ciphertexts,
        recovered,
      };
    } catch (err) {
      const msg =
        err instanceof KnapsackError
          ? formatKnapsackError(err.code, err.message)
          : "Gagal mengonversi teks.";
      return { ok: false as const, error: msg };
    }
  }, [text, publicKey]);

  return (
    <section className="kl-card" aria-label="Simulator Teks ke Blok Ciphertext">
      <h3>Simulator: Teks UTF-8 → Bit → Blok → Ciphertext</h3>

      <p className="edu-banner" role="note">
        <strong>Hanya untuk belajar.</strong> Merkle–Hellman sudah terbukti tidak aman. Jangan
        masukkan data rahasia.
      </p>

      <div className="kl-field">
        <label htmlFor="tb-text">
          Teks pesan (maks {LIMITS.MAX_TEXT_CHARS} karakter, blok n = {publicKey.length} bit)
        </label>
        <input
          id="tb-text"
          className="kl-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </div>

      <div className="kl-actions-row">
        <button type="button" className="kl-btn" onClick={() => setText("AA")}>
          Demo Deterministik (&quot;AA&quot;)
        </button>
        <button type="button" className="kl-btn" onClick={() => setText("Hi")}>
          Reset (&quot;Hi&quot;)
        </button>
      </div>

      {!computed.ok && (
        <div className="kl-player-narration" role="alert">
          <p className="kl-feedback-bad">{computed.error}</p>
        </div>
      )}

      {computed.ok && (
        <>
          <NumberView
            label={`Bit UTF-8 (${computed.byteLength} byte)`}
            value={computed.bits || "(kosong)"}
          />

          {computed.blocks.length > 0 && (
            <div className="kl-table-wrap" role="region" aria-label="Daftar blok ciphertext">
              <table className="kl-table">
                <thead>
                  <tr>
                    <th>Blok</th>
                    <th>Bit (pad 0)</th>
                    <th>Ciphertext</th>
                  </tr>
                </thead>
                <tbody>
                  {computed.blocks.map((blk, i) => (
                    <tr key={i}>
                      <td>#{i + 1}</td>
                      <td>{blk}</td>
                      <td>{computed.ciphertexts[i]?.toString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="kl-player-narration" role="status">
            <p className="kl-feedback-ok">
              Hasil dekripsi (memakai byteLength = {computed.byteLength}):{" "}
              <code>{computed.recovered}</code>
            </p>
          </div>

          <Callout variant="perhatikan" title="Enkripsi blok bersifat deterministik">
            <p>
              Blok bit yang identik selalu menghasilkan ciphertext yang sama persis. Pada teks{" "}
              <code>&quot;AA&quot;</code>, pola bit yang berulang langsung terlihat pada deretan
              ciphertext.
            </p>
          </Callout>
        </>
      )}
    </section>
  );
}
