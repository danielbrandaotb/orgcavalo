/* ============================================================
   dados/membros.js  —  ELENCO DO CLUBE
   Última alteração: 01/01/2027 às 20:37
   ============================================================ */

// id_publico: matrícula vitalícia. pin_hash: SHA-256 do ID completo. O PIN não fica aqui.
// ULTIMO_ID: maior matrícula já usada. Nenhum número volta, nem o de quem saiu.
const ULTIMO_ID = 11;

const MEMBROS = [
  {
    nome: "Daniel Brandão",
    usuario: "danielbrandaotb",
    id_publico: "OC-001",
    status: "ativo",
    pin_hash: "4947946b639dabca82941c5b585166162278db224db6dbbba9cfd719d6ac2404",
    cargo: "Founder",
    desde: "03/09/2026",
    pioneiro: true,
    foto: "daniel-brandao.webp"
  },
  {
    nome: "Lenilson Torres",
    usuario: "lenobrito",
    id_publico: "OC-002",
    status: "ativo",
    pin_hash: "c33785695ac06d5ebf26eeee893c57e65500d718f99f5982f33f8128a4893094",
    cargo: "Super Admin",
    desde: "03/09/2026",
    pioneiro: true,
    foto: "peao-padrao.webp"
  },
  {
    nome: "Paulo Pinheiro",
    usuario: "Paulogamer1807",
    id_publico: "OC-003",
    status: "ativo",
    pin_hash: "2d33320a602d95c13cec53565ac2497b2529d3e22dc9541aa55be53ffa323be2",
    cargo: "Admin",
    desde: "03/09/2026",
    pioneiro: true,
    foto: "peao-padrao.webp"
  },
  {
    nome: "Tiago Mota",
    usuario: "eletiagomota",
    id_publico: "OC-004",
    status: "ativo",
    pin_hash: "9ad763d204bca86d58f0f4f1c154660549858171ac76367d6793cb11d158d958",
    cargo: "",
    desde: "03/09/2026",
    pioneiro: true,
    foto: "tiago-mota.webp"
  },
  {
    nome: "Ivan Pires",
    usuario: "Ivazim",
    id_publico: "OC-005",
    status: "ativo",
    pin_hash: "a8577938bfde775ef913e2caedeea07ee5c3da7a20a489dd8fc18920468af6d2",
    cargo: "",
    desde: "03/09/2026",
    pioneiro: true,
    foto: "ivan-pires.webp"
  },
  {
    nome: "Caio Coutinho",
    usuario: "Cemcoutinho",
    id_publico: "OC-006",
    status: "ativo",
    pin_hash: "d2d11c198172ed2529e899a819367786d908dea8f9ff36e4eb6144e7ce0b14a8",
    cargo: "",
    desde: "26/11/2026",
    pioneiro: false,
    foto: "caio-coutinho.webp"
  },
  {
    nome: "Chender Guimarães",
    usuario: "preahDESgoto",
    id_publico: "OC-007",
    status: "ativo",
    pin_hash: "92e19dccc3ac42b538ca5ec2c5378a4b6c5d64ed1674cd2f2bf55f1d1ec30723",
    cargo: "",
    desde: "29/11/2026",
    pioneiro: false,
    foto: "chender-guimaraes.webp"
  },
  {
    nome: "Alex Guarita",
    usuario: "Anequinho",
    id_publico: "OC-008",
    status: "ativo",
    pin_hash: "8120a3093d54df9f38dcb29f544271300555368c2397d30283115360da7df99b",
    cargo: "",
    desde: "19/12/2026",
    pioneiro: false,
    foto: "alex-guarita.webp"
  },
  {
    nome: "João Felipe Rossi",
    usuario: "naoeojaoo",
    id_publico: "OC-009",
    status: "ativo",
    pin_hash: "cfb3053629a1605808063ea5bb704490c3fcaf15602d22cf1fb3fe9c37d52eee",
    cargo: "",
    desde: "28/12/2026",
    pioneiro: false,
    foto: "joao-felipe-rossi.webp"
  },
  {
    nome: "Arthur Brito",
    usuario: "Arthurbarrosbrito",
    id_publico: "OC-010",
    status: "ativo",
    pin_hash: "82879b2dc6d0825d2cee0c650ebeab5beb40a1d662005a265c29f9bce70dde03",
    cargo: "",
    desde: "31/12/2026",
    pioneiro: false,
    foto: "arthur-brito.webp"
  },
  {
    nome: "Heitor Saraiva",
    usuario: "heitorll68",
    id_publico: "OC-011",
    status: "ativo",
    pin_hash: "0955bd04dd6b1d4af1aa38cd1bfd036fc68e4783b9f56cd3b030622836034e47",
    cargo: "",
    desde: "01/01/2027",
    pioneiro: false,
    foto: "heitor-saraiva.webp"
  }
];
