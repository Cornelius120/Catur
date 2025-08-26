// Menunggu hingga seluruh halaman dimuat sebelum menjalankan skrip
document.addEventListener("DOMContentLoaded", function () {
  let board = null; // Variabel untuk menyimpan objek papan catur
  const game = new Chess(); // Membuat instance baru dari logika catur
  const statusEl = document.getElementById("status");
  const fenEl = document.getElementById("fen");
  const resetButton = document.getElementById("resetButton");

  // Fungsi ini dipanggil saat bidak diangkat
  function onDragStart(source, piece, position, orientation) {
    // Jangan biarkan bidak digerakkan jika permainan sudah selesai
    if (game.game_over()) return false;

    // Hanya izinkan pemain untuk menggerakkan bidak sesuai gilirannya
    // 'w' untuk putih, 'b' untuk hitam
    if (
      (game.turn() === "w" && piece.search(/^b/) !== -1) ||
      (game.turn() === "b" && piece.search(/^w/) !== -1)
    ) {
      return false;
    }
  }

  // Fungsi ini dipanggil saat bidak diletakkan
  function onDrop(source, target) {
    // Mencoba melakukan langkah di mesin logika catur
    const move = game.move({
      from: source,
      to: target,
      promotion: "q", // NOTE: selalu promosikan pion menjadi Ratu untuk saat ini
    });

    // Jika langkah tidak sah, kembalikan bidak ke posisi semula
    if (move === null) return "snapback";

    // Setelah langkah sah, perbarui status
    updateStatus();
  }

  // Fungsi ini dipanggil setelah animasi peletakan bidak selesai
  // Ini untuk memastikan posisi papan secara visual selalu sinkron dengan logika
  function onSnapEnd() {
    board.position(game.fen());
  }

  // Fungsi untuk memperbarui tampilan status di bawah papan
  function updateStatus() {
    let status = "";
    const moveColor = game.turn() === "w" ? "Putih" : "Hitam";

    // Cek kondisi skakmat
    if (game.in_checkmate()) {
      status = `Game Selesai, ${moveColor} Skakmat.`;
    }
    // Cek kondisi remis (draw)
    else if (game.in_draw()) {
      status = "Game Selesai, Remis.";
    }
    // Jika permainan masih berjalan
    else {
      status = `Giliran ${moveColor} Melangkah`;
      // Tambahkan info jika sedang dalam kondisi skak (check)
      if (game.in_check()) {
        status += `, ${moveColor} sedang Skak.`;
      }
    }

    statusEl.innerHTML = status;
    fenEl.innerHTML = game.fen(); // Tampilkan notasi FEN
  }

  // Konfigurasi untuk papan catur
  const config = {
    draggable: true,
    position: "start", // Posisi awal bidak catur
    // **INI BAGIAN YANG DIPERBARUI**
    // Mengubah path gambar untuk memuat dari folder lokal
    pieceTheme: "img/chesspieces/wikipedia/{piece}.png",
    onDragStart: onDragStart,
    onDrop: onDrop,
    onSnapEnd: onSnapEnd,
  };

  // Inisialisasi papan catur
  board = Chessboard("myBoard", config);

  // Event listener untuk tombol reset
  resetButton.addEventListener("click", () => {
    game.reset();
    board.start();
    updateStatus();
  });

  // Memperbarui status untuk pertama kali saat game dimuat
  updateStatus();
});
