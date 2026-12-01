export interface ReferenceEntry {
  id: string;
  citation: string;
  usedFor: string;
  status: "terverifikasi" | "perlu verifikasi";
}

export const REFERENCES: ReferenceEntry[] = [
  {
    id: "mh1978",
    citation:
      "Merkle, R. C. & Hellman, M. E. (1978). Hiding information and signatures in trapdoor knapsacks. IEEE Transactions on Information Theory, 24(5), 525–530.",
    usedFor: "Definisi sistem, deret superincreasing, trapdoor",
    status: "perlu verifikasi",
  },
  {
    id: "shamir1982",
    citation:
      "Shamir, A. (1982). A Polynomial Time Algorithm for Breaking the Basic Merkle-Hellman Cryptosystem. 23rd Annual Symposium on Foundations of Computer Science (FOCS). https://doi.org/10.1109/SFCS.1982.5",
    usedFor: "Pemecahan versi dasar",
    status: "perlu verifikasi",
  },
  {
    id: "shamir1984",
    citation:
      "Shamir, A. (1984). A Polynomial-Time Algorithm for Breaking the Basic Merkle–Hellman Cryptosystem. IEEE Transactions on Information Theory, 30(5), 699–704. https://doi.org/10.1109/TIT.1984.1056964",
    usedFor: "Versi jurnal pemecahan Merkle–Hellman dasar",
    status: "perlu verifikasi",
  },
  {
    id: "lo1985",
    citation:
      "Lagarias, J. C. & Odlyzko, A. M. (1985). Solving low-density subset sum problems. Journal of the ACM, 32(1), 229–246.",
    usedFor: "Serangan lattice untuk subset sum berkepadatan rendah",
    status: "perlu verifikasi",
  },
  {
    id: "brickell1985",
    citation:
      "Brickell, E. F. (1985). Breaking iterated knapsacks. Advances in Cryptology — CRYPTO '84, LNCS 196, 342–358.",
    usedFor: "Serangan pada varian iterasi",
    status: "perlu verifikasi",
  },
  {
    id: "karp1972",
    citation:
      "Karp, R. M. (1972). Reducibility among combinatorial problems. Dalam Complexity of Computer Computations.",
    usedFor: "Subset Sum/Knapsack NP-complete",
    status: "perlu verifikasi",
  },
  {
    id: "gj1979",
    citation: "Garey, M. R. & Johnson, D. S. (1979). Computers and Intractability. W. H. Freeman.",
    usedFor: "Latar kompleksitas NP-completeness",
    status: "perlu verifikasi",
  },
  {
    id: "cacchiani2022",
    citation:
      "Cacchiani, V. dkk. (2022), tinjauan masalah knapsack, sebagaimana dikutip pada materi kelompok.",
    usedFor: "Variasi dan model knapsack",
    status: "perlu verifikasi",
  },
];

export const REFERENCE_IDS = new Set(REFERENCES.map((r) => r.id));
