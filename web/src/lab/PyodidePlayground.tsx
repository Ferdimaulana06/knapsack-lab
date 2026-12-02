import { useState, type JSX } from "react";

type PresetId = "mh_encrypt" | "mh_decrypt" | "si_solve" | "lll_attack";

interface PyodideInstance {
  FS: {
    mkdirTree: (path: string) => void;
    writeFile: (path: string, data: string) => void;
  };
  globals: {
    set: (name: string, value: unknown) => void;
  };
  runPythonAsync: (code: string) => Promise<unknown>;
}

const PRESETS: Record<PresetId, { label: string; fn: string; defaultArg: string; hint: string }> = {
  mh_encrypt: {
    label: "merkle_hellman.encrypt_block",
    fn: "Enkripsi 5-bit dengan B = [34, 51, 58, 55, 22]",
    defaultArg: "10110",
    hint: "Masukkan 5 bit (0/1), contoh: 10110",
  },
  mh_decrypt: {
    label: "merkle_hellman.decrypt_block",
    fn: "Dekripsi trapdoor dengan W = [2, 3, 7, 14, 30], q = 61, r = 17",
    defaultArg: "147",
    hint: "Masukkan bilangan bulat ≥ 0, contoh: 147",
  },
  si_solve: {
    label: "superincreasing.solve",
    fn: "Greedy superincreasing pada W = [2, 3, 7, 14, 30]",
    defaultArg: "23",
    hint: "Masukkan target integer, contoh: 23",
  },
  lll_attack: {
    label: "lattice.lll_subset_sum",
    fn: "Serangan LLL rasional eksak pada B = [34, 51, 58, 55, 22]",
    defaultArg: "147",
    hint: "Masukkan target integer, contoh: 147",
  },
};

const PY_FILES = [
  "__init__.py",
  "errors.py",
  "modmath.py",
  "superincreasing.py",
  "merkle_hellman.py",
  "subset_sum.py",
  "lattice.py",
];

export function PyodidePlayground({ basePath = "" }: { basePath?: string }): JSX.Element {
  const [pyodide, setPyodide] = useState<PyodideInstance | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [preset, setPreset] = useState<PresetId>("mh_encrypt");
  const [argInput, setArgInput] = useState(PRESETS.mh_encrypt.defaultArg);
  const [output, setOutput] = useState<string>("");
  const [running, setRunning] = useState(false);

  const prefix = basePath.replace(/\/$/, "");

  const handleLoadPyodide = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const mod = (await import(/* @vite-ignore */ `${prefix}/pyodide/pyodide.mjs`)) as {
        loadPyodide: (opts: { indexURL: string }) => Promise<PyodideInstance>;
      };
      const py = await mod.loadPyodide({ indexURL: `${prefix}/pyodide/` });
      py.FS.mkdirTree("/home/pyodide/knapsack_lab");
      for (const file of PY_FILES) {
        const resp = await fetch(`${prefix}/pyodide/knapsack_lab/${file}`);
        if (!resp.ok) {
          throw new Error(`Gagal memuat ${file} (${resp.status})`);
        }
        const text = await resp.text();
        py.FS.writeFile(`/home/pyodide/knapsack_lab/${file}`, text);
      }
      await py.runPythonAsync(
        "import sys\nif '/home/pyodide' not in sys.path:\n    sys.path.insert(0, '/home/pyodide')",
      );
      setPyodide(py);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Gagal memuat Pyodide.");
    } finally {
      setLoading(false);
    }
  };

  const handlePresetChange = (next: PresetId) => {
    setPreset(next);
    setArgInput(PRESETS[next].defaultArg);
    setOutput("");
  };

  const handleRun = async () => {
    if (!pyodide) return;
    setRunning(true);
    setOutput("");
    try {
      const trimmed = argInput.trim();
      if (preset === "mh_encrypt") {
        if (!/^[01]{5}$/.test(trimmed)) {
          setOutput("Galat validasi: masukkan tepat 5 bit (hanya 0 dan 1).");
          return;
        }
        pyodide.globals.set("arg_bits", trimmed);
        const res = await pyodide.runPythonAsync(`
import json
from knapsack_lab import merkle_hellman
pub = [34, 51, 58, 55, 22]
c = merkle_hellman.encrypt_block(arg_bits, pub)
json.dumps({"public_key": pub, "bits": arg_bits, "ciphertext": c}, indent=2)
`);
        setOutput(String(res));
      } else {
        if (!/^\d{1,12}$/.test(trimmed)) {
          setOutput("Galat validasi: masukkan bilangan bulat non-negatif (maks 12 digit).");
          return;
        }
        pyodide.globals.set("arg_int", Number(trimmed));
        const code =
          preset === "mh_decrypt"
            ? `
import json
from knapsack_lab import merkle_hellman
w, q, r = [2, 3, 7, 14, 30], 61, 17
try:
    bits = merkle_hellman.decrypt_block(arg_int, w, q, r)
    out = json.dumps({"ciphertext": arg_int, "bits": bits}, indent=2)
except Exception as exc:
    out = json.dumps({"error": str(exc)}, indent=2)
out
`
            : preset === "si_solve"
              ? `
import json
from knapsack_lab import superincreasing
w = [2, 3, 7, 14, 30]
res = superincreasing.solve(w, arg_int)
json.dumps({"sequence": w, "target": arg_int, "bits": res["bits"], "exact": res["exact"]}, indent=2)
`
              : `
import json
from knapsack_lab import lattice
pub = [34, 51, 58, 55, 22]
res = lattice.lll_subset_sum(pub, arg_int)
json.dumps({"public_key": pub, "target": arg_int, "solutions": res["solutions"], "operations": res["operations"]}, indent=2)
`;
        const res = await pyodide.runPythonAsync(code);
        setOutput(String(res));
      }
    } catch (err) {
      setOutput(`Galat Python: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="kl-sim" aria-label="Playground Pyodide">
      <div className="kl-card">
        <h3>Runtime Python Lokal (Pyodide — Tanpa CDN)</h3>
        <p>
          Halaman ini menjalankan paket <code>knapsack_lab</code> asli melalui WebAssembly
          self-hosted. Tidak ada kode bebas dari pengguna dan tidak ada request pihak ketiga.
        </p>

        {!pyodide ? (
          <div className="kl-actions-row">
            <button
              type="button"
              className="kl-btn kl-btn-primary"
              disabled={loading}
              onClick={handleLoadPyodide}
            >
              {loading ? "Memuat Python…" : "Muat Python (±13 MB)"}
            </button>
          </div>
        ) : (
          <p className="kl-feedback-ok" role="status">
            Pyodide siap. Paket <code>knapsack_lab</code> dimuat dari origin sendiri.
          </p>
        )}

        {loadError && (
          <p className="kl-feedback-bad" role="alert">
            {loadError}
          </p>
        )}
      </div>

      {pyodide && (
        <div className="kl-card">
          <div className="kl-field">
            <label htmlFor="py-preset">Pilih fungsi tetap dari knapsack_lab</label>
            <select
              id="py-preset"
              value={preset}
              onChange={(e) => handlePresetChange(e.target.value as PresetId)}
            >
              {(Object.keys(PRESETS) as PresetId[]).map((id) => (
                <option key={id} value={id}>
                  {PRESETS[id].label}
                </option>
              ))}
            </select>
            <p className="kl-hint">{PRESETS[preset].fn}</p>
          </div>

          <div className="kl-field">
            <label htmlFor="py-arg">Parameter</label>
            <input
              id="py-arg"
              type="text"
              inputMode="numeric"
              value={argInput}
              onChange={(e) => setArgInput(e.target.value)}
            />
            <p className="kl-hint">{PRESETS[preset].hint}</p>
          </div>

          <div className="kl-actions-row">
            <button
              type="button"
              className="kl-btn kl-btn-primary"
              disabled={running}
              onClick={handleRun}
            >
              {running ? "Menjalankan…" : "Jalankan Fungsi Python"}
            </button>
          </div>

          {output && (
            <pre className="kl-code-output" aria-live="polite">
              <code>{output}</code>
            </pre>
          )}
        </div>
      )}
    </section>
  );
}
