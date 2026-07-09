-- =====================================================
--  DATABASE: PerpustakaanKu
--  Sistem Informasi Perpustakaan Sekolah
--  v2 — Data diperluas (200 buku, 10 siswa, 18 transaksi)
-- =====================================================

CREATE DATABASE IF NOT EXISTS perpustakaanku
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE perpustakaanku;

-- =====================================================
--  TABEL 1: admin
-- =====================================================
CREATE TABLE admin (
    id           INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
    nip          VARCHAR(20)    NOT NULL UNIQUE,
    username     VARCHAR(50)    NOT NULL UNIQUE,
    nama_lengkap VARCHAR(100)   NOT NULL,
    password     VARCHAR(255)   NOT NULL,
    created_at   TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
--  TABEL 2: siswa
-- =====================================================
CREATE TABLE siswa (
    id           INT UNSIGNED   AUTO_INCREMENT PRIMARY KEY,
    id_anggota   VARCHAR(10)    NOT NULL UNIQUE,
    nisn         VARCHAR(20)    NOT NULL UNIQUE,
    username     VARCHAR(50)    NOT NULL UNIQUE,
    nama_lengkap VARCHAR(100)   NOT NULL,
    kelas        VARCHAR(20)    NOT NULL,
    email        VARCHAR(100),
    password     VARCHAR(255)   NOT NULL,
    status       ENUM('Aktif','Non-Aktif') NOT NULL DEFAULT 'Aktif',
    created_at   TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
--  TABEL 3: buku
-- =====================================================
CREATE TABLE buku (
    id            INT UNSIGNED  AUTO_INCREMENT PRIMARY KEY,
    kode_buku     VARCHAR(10)   NOT NULL UNIQUE,
    judul         VARCHAR(200)  NOT NULL,
    penulis       VARCHAR(100)  NOT NULL,
    penerbit      VARCHAR(100),
    tahun_terbit  YEAR,
    isbn          VARCHAR(20),
    kategori      VARCHAR(50)   NOT NULL,
    stok_total    INT UNSIGNED  NOT NULL DEFAULT 1,
    stok_tersedia INT UNSIGNED  NOT NULL DEFAULT 1,
    created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================================================
--  TABEL 4: peminjaman
-- =====================================================
CREATE TABLE peminjaman (
    id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    id_pinjam       VARCHAR(10)     NOT NULL UNIQUE,
    id_siswa        INT UNSIGNED    NOT NULL,
    id_buku         INT UNSIGNED    NOT NULL,
    tanggal_pinjam  DATE            NOT NULL,
    durasi_hari     TINYINT UNSIGNED NOT NULL DEFAULT 7,
    batas_kembali   DATE            NOT NULL,
    status          ENUM('Dipinjam','Dikembalikan','Terlambat','Hilang') NOT NULL DEFAULT 'Dipinjam',
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_siswa) REFERENCES siswa(id)  ON UPDATE CASCADE ON DELETE RESTRICT,
    FOREIGN KEY (id_buku)  REFERENCES buku(id)   ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================
--  TABEL 5: pengembalian
-- =====================================================
CREATE TABLE pengembalian (
    id              INT UNSIGNED    AUTO_INCREMENT PRIMARY KEY,
    id_kembali      VARCHAR(10)     NOT NULL UNIQUE,
    id_peminjaman   INT UNSIGNED    NOT NULL,
    tanggal_kembali DATE            NOT NULL,
    kondisi_buku    ENUM('Baik','Rusak Ringan','Rusak Berat','Hilang') NOT NULL DEFAULT 'Baik',
    denda           DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    keterangan      TEXT,
    created_at      TIMESTAMP       DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_peminjaman) REFERENCES peminjaman(id) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- =====================================================
--  DATA: ADMIN
--
--  Username  | NIP                 | Nama          | Password
--  admin1    | 197501012000031001  | Budi Santoso  | admin123
--  admin2    | 198203152005042002  | Dewi Rahayu   | admin456
-- =====================================================
INSERT INTO admin (nip, username, nama_lengkap, password) VALUES
('197501012000031001', 'admin1', 'Budi Santoso', 'admin123'),
('198203152005042002', 'admin2', 'Dewi Rahayu',  'admin456');

-- =====================================================
--  DATA: SISWA
--
--  Username   | NISN       | ID Anggota | Nama                | Password
--  ahmad      | 0071234501 | AG-001     | Ahmad Fauzi         | siswa123
--  siti       | 0081234502 | AG-002     | Siti Aminah         | siswa456
--  rizky      | 0091234503 | AG-003     | Rizky Pratama       | siswa789
--  nurul      | 0101234504 | AG-004     | Nurul Hidayah       | nurul123
--  dimas      | 0111234505 | AG-005     | Dimas Ardiansyah    | dimas123
--  farah      | 0121234506 | AG-006     | Farah Aulia         | farah123
--  bagas      | 0131234507 | AG-007     | Bagas Wicaksono     | bagas123
--  tiara      | 0141234508 | AG-008     | Tiara Kusuma        | tiara123
--  rendi      | 0151234509 | AG-009     | Rendi Saputra       | rendi123
--  hana       | 0161234510 | AG-010     | Hana Permata        | hana123
-- =====================================================
INSERT INTO siswa (id_anggota, nisn, username, nama_lengkap, kelas, email, password, status) VALUES
('AG-001', '0071234501', 'ahmad', 'Ahmad Fauzi',       'XII IPA 1', 'ahmad@mail.com',   'siswa123',  'Aktif'),
('AG-002', '0081234502', 'siti',  'Siti Aminah',       'XI IPS 2',  'siti@mail.com',    'siswa456',  'Aktif'),
('AG-003', '0091234503', 'rizky', 'Rizky Pratama',     'X IPA 3',   'rizky@mail.com',   'siswa789',  'Aktif'),
('AG-004', '0101234504', 'nurul', 'Nurul Hidayah',     'XII IPS 1', 'nurul@mail.com',   'nurul123',  'Aktif'),
('AG-005', '0111234505', 'dimas', 'Dimas Ardiansyah',  'XI IPA 2',  'dimas@mail.com',   'dimas123',  'Non-Aktif'),
('AG-006', '0121234506', 'farah', 'Farah Aulia',       'XII IPA 2', 'farah@mail.com',   'farah123',  'Aktif'),
('AG-007', '0131234507', 'bagas', 'Bagas Wicaksono',   'X IPS 1',   'bagas@mail.com',   'bagas123',  'Aktif'),
('AG-008', '0141234508', 'tiara', 'Tiara Kusuma',      'XI IPA 1',  'tiara@mail.com',   'tiara123',  'Aktif'),
('AG-009', '0151234509', 'rendi', 'Rendi Saputra',     'XII IPS 2', 'rendi@mail.com',   'rendi123',  'Aktif'),
('AG-010', '0161234510', 'hana',  'Hana Permata',      'X IPA 1',   'hana@mail.com',    'hana123',   'Aktif');

-- =====================================================
--  DATA: BUKU (200 judul, beragam kategori)
-- =====================================================
INSERT INTO buku (kode_buku, judul, penulis, penerbit, tahun_terbit, isbn, kategori, stok_total, stok_tersedia) VALUES
('BK-001', 'Laskar Pelangi',                          'Andrea Hirata',            'Bentang Pustaka',   2005, '978-979-1227-00-1', 'Novel',             3, 2),
('BK-002', 'Bumi Manusia',                            'Pramoedya Ananta Toer',    'Lentera Dipantara', 1980, '978-979-97312-3-2', 'Sejarah',           2, 1),
('BK-003', 'Algoritma Pemrograman',                   'Rinaldi Munir',            'Informatika',       2016, '978-602-1514-28-7', 'Edukasi',           2, 2),
('BK-004', 'Struktur Data dan Algoritma Java',        'Laksana Pemuda',           'Elex Media',        2019, '978-602-0462-88-3', 'Edukasi',           2, 2),
('BK-005', 'Sistem Pendukung Keputusan dengan AHP',   'Prof. Dr. Ichsan',         'Graha Ilmu',        2018, '978-979-756-980-2', 'Edukasi',           1, 0),
('BK-006', 'Pemrograman Berorientasi Objek',          'Abdul Kadir',              'Andi Publisher',    2020, '978-979-29-6783-9', 'Edukasi',           2, 1),
('BK-007', 'Harry Potter dan Batu Bertuah',           'J.K. Rowling',             'Gramedia',          2000, '978-979-22-0661-1', 'Novel',             3, 3),
('BK-008', 'Ayat-Ayat Cinta',                        'Habiburrahman El Shirazy', 'Republika',         2004, '978-979-1102-10-2', 'Novel',             2, 2),
('BK-009', 'Sejarah Indonesia Modern 1200-2004',      'M.C. Ricklefs',            'Serambi',           2008, '978-979-024-115-7', 'Sejarah',           2, 2),
('BK-010', 'Dasar-Dasar Akuntansi',                  'Al. Haryono Jusup',        'STIE YKPN',         2015, '978-979-878-342-0', 'Ekonomi',           2, 2),
('BK-011', 'Perahu Kertas',                           'Dee Lestari',              'Bentang Pustaka',   2009, '978-979-1227-38-4', 'Novel',             2, 1),
('BK-012', 'Negeri 5 Menara',                        'Ahmad Fuadi',              'Gramedia',          2009, '978-979-22-4981-6', 'Novel',             2, 2),
('BK-013', 'Pengantar Ilmu Komputer',                'John D. Carpinelli',       'Andi Publisher',    2006, '978-979-29-0051-3', 'Edukasi',           1, 1),
('BK-014', 'Kimia Dasar Jilid 1',                    'Raymond Chang',            'Erlangga',          2010, '978-602-241-012-8', 'Sains',             2, 2),
('BK-015', 'Biologi Sel dan Molekuler',              'Lodish Harvey',            'Freeman',           2016, '978-1-319-06782-6', 'Sains',             1, 1),
('BK-016', 'Matematika Diskrit',                     'Kenneth Rosen',            'McGraw-Hill',       2012, '978-0-07-338309-5', 'Edukasi',           2, 2),
('BK-017', 'Manajemen Sumber Daya Manusia',          'Malayu Hasibuan',          'Bumi Aksara',       2017, '978-979-010-438-4', 'Ekonomi',           2, 2),
('BK-018', 'Filosofi Teras',                         'Henry Manampiring',        'Kompas',            2019, '978-602-412-716-0', 'Filsafat',          3, 3),
('BK-019', 'Atomic Habits',                          'James Clear',              'Gramedia',          2020, '978-979-22-7626-3', 'Pengembangan Diri', 3, 2),
('BK-020', 'Ikigai',                                 'Hector Garcia',            'GPU',               2018, '978-979-22-7345-3', 'Pengembangan Diri', 2, 2),
-- Novel (BK-021 s/d BK-050)
('BK-021', 'Sang Pemimpi',                           'Andrea Hirata',            'Bentang Pustaka',   2006, '978-979-1227-01-8', 'Novel',             2, 2),
('BK-022', 'Edensor',                                'Andrea Hirata',            'Bentang Pustaka',   2007, '978-979-1227-02-5', 'Novel',             2, 2),
('BK-023', 'Maryamah Karpov',                        'Andrea Hirata',            'Bentang Pustaka',   2008, '978-979-1227-03-2', 'Novel',             2, 1),
('BK-024', 'Ronggeng Dukuh Paruk',                   'Ahmad Tohari',             'Gramedia',          2003, '978-979-22-0145-6', 'Novel',             2, 2),
('BK-025', 'Siti Nurbaya',                           'Marah Rusli',              'Balai Pustaka',     1922, '978-979-666-222-1', 'Novel',             1, 1),
('BK-026', 'Tenggelamnya Kapal Van der Wijck',       'Hamka',                    'Gema Insani',       1938, '978-979-561-777-2', 'Novel',             2, 2),
('BK-027', 'Di Bawah Lindungan Kabah',               'Hamka',                    'Gema Insani',       1938, '978-979-561-778-9', 'Novel',             2, 2),
('BK-028', 'Supernova: Ksatria, Puteri, dan Bintang Jatuh', 'Dee Lestari',      'Truedee Books',     2001, '978-979-1227-10-0', 'Novel',             2, 1),
('BK-029', 'Supernova: Akar',                        'Dee Lestari',              'Truedee Books',     2002, '978-979-1227-11-7', 'Novel',             2, 2),
('BK-030', 'Pulang',                                 'Tere Liye',                'Republika',         2015, '978-602-0822-55-3', 'Novel',             3, 3),
('BK-031', 'Hujan',                                  'Tere Liye',                'Gramedia',          2016, '978-979-22-7001-8', 'Novel',             3, 2),
('BK-032', 'Rindu',                                  'Tere Liye',                'Republika',         2014, '978-602-0822-10-2', 'Novel',             2, 2),
('BK-033', 'Hafalan Shalat Delisa',                  'Tere Liye',                'Republika',         2005, '978-979-1102-20-1', 'Novel',             2, 2),
('BK-034', 'Berjuta Rasanya',                        'Tere Liye',                'Republika',         2012, '978-602-0822-01-0', 'Novel',             2, 1),
('BK-035', 'The Da Vinci Code',                      'Dan Brown',                'Bentang Pustaka',   2004, '978-979-1227-50-6', 'Novel',             2, 2),
('BK-036', 'Angels & Demons',                        'Dan Brown',                'Bentang Pustaka',   2003, '978-979-1227-51-3', 'Novel',             2, 2),
('BK-037', 'Inferno',                                'Dan Brown',                'Bentang Pustaka',   2013, '978-979-1227-52-0', 'Novel',             2, 2),
('BK-038', 'The Alchemist',                          'Paulo Coelho',             'GPU',               1988, '978-979-22-1234-5', 'Novel',             3, 3),
('BK-039', 'Brida',                                  'Paulo Coelho',             'GPU',               1990, '978-979-22-1235-2', 'Novel',             2, 2),
('BK-040', 'Kite Runner',                            'Khaled Hosseini',          'Qanita',            2003, '978-602-0380-10-5', 'Novel',             2, 2),
('BK-041', 'A Thousand Splendid Suns',               'Khaled Hosseini',          'Qanita',            2007, '978-602-0380-11-2', 'Novel',             2, 1),
('BK-042', 'To Kill a Mockingbird',                  'Harper Lee',               'GPU',               1960, '978-979-22-3456-7', 'Novel',             2, 2),
('BK-043', 'Animal Farm',                            'George Orwell',            'GPU',               1945, '978-979-22-3457-4', 'Novel',             2, 2),
('BK-044', '1984',                                   'George Orwell',            'GPU',               1949, '978-979-22-3458-1', 'Novel',             2, 2),
('BK-045', 'Brave New World',                        'Aldous Huxley',            'GPU',               1932, '978-979-22-3459-8', 'Novel',             1, 1),
('BK-046', 'Dilan 1990',                             'Pidi Baiq',                'Pastel Books',      2014, '978-602-7870-19-7', 'Novel',             3, 3),
('BK-047', 'Dilan 1991',                             'Pidi Baiq',                'Pastel Books',      2015, '978-602-7870-20-3', 'Novel',             3, 2),
('BK-048', 'Milea: Suara dari Dilan',                'Pidi Baiq',                'Pastel Books',      2016, '978-602-7870-21-0', 'Novel',             2, 2),
('BK-049', 'Cinta di Ujung Sajadah',                 'Asma Nadia',               'Republika',         2008, '978-979-1102-30-0', 'Novel',             2, 2),
('BK-050', 'Surga yang Tak Dirindukan',              'Asma Nadia',               'Republika',         2014, '978-602-0822-60-7', 'Novel',             2, 1),
-- Sejarah (BK-051 s/d BK-070)
('BK-051', 'Sejarah Nasional Indonesia Jilid I',     'Sartono Kartodirdjo',      'Balai Pustaka',     1975, '978-979-666-101-9', 'Sejarah',           2, 2),
('BK-052', 'Sejarah Nasional Indonesia Jilid II',    'Sartono Kartodirdjo',      'Balai Pustaka',     1975, '978-979-666-102-6', 'Sejarah',           2, 2),
('BK-053', 'Pemberontakan Petani Banten 1888',       'Sartono Kartodirdjo',      'Dunia Pustaka Jaya',1966, '978-979-666-103-3', 'Sejarah',           1, 1),
('BK-054', 'Revolusi Prancis',                       'Albert Soboul',            'GPU',               1999, '978-979-22-2001-2', 'Sejarah',           2, 2),
('BK-055', 'Perang Dunia I',                         'John Keegan',              'GPU',               2001, '978-979-22-2002-9', 'Sejarah',           2, 2),
('BK-056', 'Perang Dunia II',                        'Antony Beevor',            'GPU',               2012, '978-979-22-2003-6', 'Sejarah',           2, 1),
('BK-057', 'Sejarah Kerajaan Majapahit',             'Slamet Muljana',           'LKiS',              2005, '978-979-9492-19-8', 'Sejarah',           1, 1),
('BK-058', 'Sejarah Kerajaan Sriwijaya',             'Slamet Muljana',           'LKiS',              2006, '978-979-9492-20-4', 'Sejarah',           1, 1),
('BK-059', 'Abad yang Berlari',                      'Taufik Abdullah',          'Gramedia',          2001, '978-979-22-1500-1', 'Sejarah',           2, 2),
('BK-060', 'Indonesia dalam Arus Sejarah Jilid I',   'Taufik Abdullah',          'Ichtiar Baru',      2012, '978-979-461-851-0', 'Sejarah',           2, 2),
('BK-061', 'Proklamasi 17 Agustus 1945',             'Nugroho Notosusanto',      'Balai Pustaka',     1985, '978-979-666-200-9', 'Sejarah',           2, 2),
('BK-062', 'Biografi Soekarno',                      'Lambert Giebels',          'Grasindo',          2001, '978-979-0250-49-3', 'Sejarah',           2, 2),
('BK-063', 'Biografi Hatta',                         'Deliar Noer',              'Kompas',            2012, '978-979-709-641-3', 'Sejarah',           2, 1),
('BK-064', 'Sejarah Peradaban Islam',                'Philip K. Hitti',          'Murai Kencana',     2014, '978-602-285-001-4', 'Sejarah',           2, 2),
('BK-065', 'Sejarah Islam Indonesia',                'Azyumardi Azra',           'Serambi',           2004, '978-979-024-116-4', 'Sejarah',           2, 2),
('BK-066', 'Runtuhnya Kekhilafahan Turki Utsmani',   'Muhammad al-Ghazali',      'Pustaka Al-Kautsar',2003, '978-979-592-500-3', 'Sejarah',           1, 1),
('BK-067', 'Sejarah Filsafat Barat',                 'Bertrand Russell',         'Pustaka Pelajar',   2002, '978-979-9289-17-0', 'Sejarah',           2, 2),
('BK-068', 'Peradaban Mesir Kuno',                   'Barbara Mertz',            'GPU',               2008, '978-979-22-3800-8', 'Sejarah',           2, 2),
('BK-069', 'Sejarah Romawi Kuno',                    'Mary Beard',               'GPU',               2016, '978-979-22-3801-5', 'Sejarah',           2, 2),
('BK-070', 'Sejarah Yunani Klasik',                  'Peter Green',              'GPU',               2019, '978-979-22-3802-2', 'Sejarah',           2, 2),
-- Edukasi / Teknologi (BK-071 s/d BK-100)
('BK-071', 'Clean Code',                             'Robert C. Martin',         'Andi Publisher',    2008, '978-979-29-5001-5', 'Edukasi',           2, 2),
('BK-072', 'The Pragmatic Programmer',               'David Thomas',             'Andi Publisher',    1999, '978-979-29-5002-2', 'Edukasi',           2, 2),
('BK-073', 'Design Patterns',                        'Gang of Four',             'Andi Publisher',    1994, '978-979-29-5003-9', 'Edukasi',           1, 1),
('BK-074', 'Introduction to Algorithms',             'Cormen et al.',            'Erlangga',          2009, '978-602-241-100-2', 'Edukasi',           2, 1),
('BK-075', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell',       'Erlangga',          2016, '978-602-241-101-9', 'Edukasi',           2, 2),
('BK-076', 'Machine Learning Yearning',              'Andrew Ng',                'Deeplearning.ai',   2018, '978-000-000-001-1', 'Edukasi',           2, 2),
('BK-077', 'Python untuk Data Science',              'Wes McKinney',             'Andi Publisher',    2017, '978-979-29-5100-5', 'Edukasi',           2, 2),
('BK-078', 'Belajar Pemrograman Python',             'Andi Sunyoto',             'Andi Publisher',    2019, '978-979-29-5101-2', 'Edukasi',           3, 3),
('BK-079', 'Dasar Pemrograman Web',                  'Betha Sidik',              'Informatika',       2017, '978-602-1514-50-8', 'Edukasi',           2, 2),
('BK-080', 'JavaScript: The Good Parts',             'Douglas Crockford',        'Andi Publisher',    2008, '978-979-29-5102-9', 'Edukasi',           2, 1),
('BK-081', 'Belajar React.js',                       'Eko Kurniawan Khannedy',   'PZN',               2021, '978-000-000-002-8', 'Edukasi',           2, 2),
('BK-082', 'Node.js: Up and Running',                'Tom Hughes-Croucher',      'Andi Publisher',    2012, '978-979-29-5103-6', 'Edukasi',           2, 2),
('BK-083', 'Database Systems: Design, Implementation', 'Thomas M. Connolly',    'Erlangga',          2015, '978-602-241-102-6', 'Edukasi',           2, 2),
('BK-084', 'Pengantar Basis Data',                   'Fatansyah',                'Informatika',       2018, '978-602-1514-51-5', 'Edukasi',           2, 2),
('BK-085', 'Jaringan Komputer',                      'Andrew S. Tanenbaum',      'Erlangga',          2011, '978-602-241-103-3', 'Edukasi',           2, 1),
('BK-086', 'Sistem Operasi',                         'Abraham Silberschatz',     'Erlangga',          2018, '978-602-241-104-0', 'Edukasi',           2, 2),
('BK-087', 'Kecerdasan Buatan',                      'T. Sutojo',                'Andi Publisher',    2011, '978-979-29-5104-3', 'Edukasi',           1, 1),
('BK-088', 'Pengantar Sistem Informasi',             'Jogiyanto Hartono',        'Andi Publisher',    2017, '978-979-29-5105-0', 'Edukasi',           2, 2),
('BK-089', 'Analisis dan Desain Sistem Informasi',   'Jogiyanto Hartono',        'Andi Publisher',    2017, '978-979-29-5106-7', 'Edukasi',           2, 2),
('BK-090', 'UML Distilled',                          'Martin Fowler',            'Andi Publisher',    2003, '978-979-29-5107-4', 'Edukasi',           2, 1),
('BK-091', 'Rekayasa Perangkat Lunak',               'Roger S. Pressman',        'Andi Publisher',    2012, '978-979-29-5108-1', 'Edukasi',           2, 2),
('BK-092', 'Keamanan Sistem Komputer',               'William Stallings',        'Erlangga',          2017, '978-602-241-105-7', 'Edukasi',           2, 2),
('BK-093', 'Teknik Informatika',                     'Wahyu Widodo',             'Graha Ilmu',        2016, '978-979-756-981-9', 'Edukasi',           2, 2),
('BK-094', 'Pemrograman Mobile Android',             'Nazruddin Safaat',         'Informatika',       2015, '978-602-1514-52-2', 'Edukasi',           2, 1),
('BK-095', 'Pengantar Machine Learning',             'Laurence Moroney',         'GPU',               2020, '978-979-22-5000-3', 'Edukasi',           2, 2),
('BK-096', 'Deep Learning',                          'Ian Goodfellow',           'Erlangga',          2016, '978-602-241-106-4', 'Edukasi',           1, 1),
('BK-097', 'Data Mining: Konsep dan Teknik',         'Jiawei Han',               'Elsevier',          2011, '978-000-000-003-5', 'Edukasi',           2, 2),
('BK-098', 'Statistika untuk Penelitian',            'Sugiyono',                 'Alfabeta',          2019, '978-602-9328-15-4', 'Edukasi',           3, 3),
('BK-099', 'Metode Penelitian Kuantitatif',          'Sugiyono',                 'Alfabeta',          2018, '978-602-9328-16-1', 'Edukasi',           2, 2),
('BK-100', 'Metodologi Penelitian Pendidikan',       'Nana Syaodih Sukmadinata', 'Remaja Rosdakarya', 2017, '978-979-692-234-3', 'Edukasi',           2, 2),
-- Sains (BK-101 s/d BK-120)
('BK-101', 'Fisika Dasar Jilid 1',                   'Halliday & Resnick',       'Erlangga',          2010, '978-602-241-200-9', 'Sains',             2, 2),
('BK-102', 'Fisika Dasar Jilid 2',                   'Halliday & Resnick',       'Erlangga',          2010, '978-602-241-201-6', 'Sains',             2, 2),
('BK-103', 'Kimia Dasar Jilid 2',                    'Raymond Chang',            'Erlangga',          2010, '978-602-241-013-5', 'Sains',             2, 1),
('BK-104', 'Kimia Organik Dasar',                    'Ralph J. Fessenden',       'Erlangga',          2010, '978-602-241-014-2', 'Sains',             2, 2),
('BK-105', 'Biologi Umum',                           'Campbell & Reece',         'Erlangga',          2010, '978-602-241-015-9', 'Sains',             2, 2),
('BK-106', 'Genetika Dasar',                         'Suryo',                    'UGM Press',         2013, '978-602-8864-45-7', 'Sains',             2, 2),
('BK-107', 'Ekologi Tumbuhan',                       'Soerianegara',             'IPB Press',         2005, '978-979-493-051-3', 'Sains',             1, 1),
('BK-108', 'Mikrokontroler dan Antarmuka',           'Malvino',                  'Erlangga',          2003, '978-602-241-016-6', 'Sains',             2, 2),
('BK-109', 'Astronomi Dasar',                        'Gunawan Admiranto',        'Mizan',             2009, '978-979-433-555-8', 'Sains',             2, 2),
('BK-110', 'Geologi Dasar',                          'Djauhari Noor',            'Graha Ilmu',        2012, '978-979-756-982-6', 'Sains',             1, 1),
('BK-111', 'Termodinamika Teknik',                   'Cengel & Boles',           'Erlangga',          2011, '978-602-241-202-3', 'Sains',             2, 2),
('BK-112', 'Mekanika Fluida',                        'Frank M. White',           'Erlangga',          2011, '978-602-241-203-0', 'Sains',             2, 1),
('BK-113', 'Ilmu Tanah',                             'Hardjowigeno',             'Akademika Pressindo',2015,'978-979-8015-07-5', 'Sains',             1, 1),
('BK-114', 'Pengantar Meteorologi dan Klimatologi',  'Tjasyono',                 'ITB Press',         2008, '978-979-8001-33-6', 'Sains',             2, 2),
('BK-115', 'A Brief History of Time',                'Stephen Hawking',          'GPU',               1988, '978-979-22-3900-5', 'Sains',             3, 3),
('BK-116', 'The Selfish Gene',                       'Richard Dawkins',          'GPU',               1976, '978-979-22-3901-2', 'Sains',             2, 2),
('BK-117', 'Cosmos',                                 'Carl Sagan',               'GPU',               1980, '978-979-22-3902-9', 'Sains',             2, 2),
('BK-118', 'Sapiens: Riwayat Singkat Umat Manusia',  'Yuval Noah Harari',        'KPG',               2015, '978-979-91-0956-3', 'Sains',             3, 2),
('BK-119', 'Homo Deus',                              'Yuval Noah Harari',        'KPG',               2017, '978-979-91-0957-0', 'Sains',             2, 2),
('BK-120', '21 Pelajaran untuk Abad ke-21',          'Yuval Noah Harari',        'KPG',               2018, '978-979-91-0958-7', 'Sains',             2, 2),
-- Ekonomi (BK-121 s/d BK-140)
('BK-121', 'Pengantar Ekonomi Mikro',                'N. Gregory Mankiw',        'Erlangga',          2014, '978-602-241-300-6', 'Ekonomi',           2, 2),
('BK-122', 'Pengantar Ekonomi Makro',                'N. Gregory Mankiw',        'Erlangga',          2014, '978-602-241-301-3', 'Ekonomi',           2, 2),
('BK-123', 'Ekonomi Pembangunan',                    'Lincolin Arsyad',          'STIE YKPN',         2015, '978-979-878-343-7', 'Ekonomi',           2, 1),
('BK-124', 'Analisis Laporan Keuangan',              'Kasmir',                   'Rajawali Press',    2016, '978-979-769-300-1', 'Ekonomi',           2, 2),
('BK-125', 'Pengantar Manajemen',                    'T. Hani Handoko',          'BPFE',              2014, '978-979-503-200-4', 'Ekonomi',           2, 2),
('BK-126', 'Manajemen Pemasaran',                    'Philip Kotler',            'Erlangga',          2016, '978-602-241-302-0', 'Ekonomi',           2, 2),
('BK-127', 'Perilaku Konsumen',                      'Philip Kotler',            'Erlangga',          2012, '978-602-241-303-7', 'Ekonomi',           2, 1),
('BK-128', 'Manajemen Keuangan',                     'Eugene Brigham',           'Erlangga',          2015, '978-602-241-304-4', 'Ekonomi',           2, 2),
('BK-129', 'Akuntansi Biaya',                        'Mulyadi',                  'Salemba Empat',     2015, '978-979-780-300-2', 'Ekonomi',           2, 2),
('BK-130', 'Ekonomi Syariah',                        'M. Shiddiqy Al-Banna',     'Graha Ilmu',        2017, '978-979-756-983-3', 'Ekonomi',           2, 2),
('BK-131', 'Perpajakan Indonesia',                   'Siti Resmi',               'Salemba Empat',     2019, '978-979-780-301-9', 'Ekonomi',           2, 1),
('BK-132', 'Pasar Modal Indonesia',                  'Tjiptono Darmadji',        'Salemba Empat',     2012, '978-979-780-302-6', 'Ekonomi',           2, 2),
('BK-133', 'Koperasi: Teori dan Praktik',            'Arifin Sitio',             'Erlangga',          2001, '978-602-241-305-1', 'Ekonomi',           2, 2),
('BK-134', 'Kewirausahaan',                          'Suryana',                  'Salemba Empat',     2014, '978-979-780-303-3', 'Ekonomi',           3, 3),
('BK-135', 'Bisnis Internasional',                   'Ball et al.',              'Salemba Empat',     2014, '978-979-780-304-0', 'Ekonomi',           2, 2),
('BK-136', 'Manajemen Operasi',                      'William J. Stevenson',     'Erlangga',          2015, '978-602-241-306-8', 'Ekonomi',           2, 2),
('BK-137', 'Teori Portofolio dan Analisis Investasi','Jogiyanto Hartono',        'BPFE',              2017, '978-979-503-201-1', 'Ekonomi',           2, 1),
('BK-138', 'Hukum Bisnis',                           'Zaeni Asyhadie',           'Rajawali Press',    2016, '978-979-769-301-8', 'Ekonomi',           2, 2),
('BK-139', 'Ekonometrika Dasar',                     'Gujarati',                 'Erlangga',          2012, '978-602-241-307-5', 'Ekonomi',           2, 2),
('BK-140', 'Manajemen Strategik',                    'Fred R. David',            'Salemba Empat',     2016, '978-979-780-305-7', 'Ekonomi',           2, 2),
-- Filsafat & Agama (BK-141 s/d BK-155)
('BK-141', 'Filsafat Ilmu',                          'Jujun S. Suriasumantri',   'Pustaka Sinar Harapan',2005,'978-979-416-124-2','Filsafat',         2, 2),
('BK-142', 'Pengantar Filsafat',                     'Louis O. Kattsoff',        'Tiara Wacana',      1992, '978-979-9243-05-3', 'Filsafat',          2, 2),
('BK-143', 'Sejarah Filsafat Yunani',                'K. Bertens',               'Kanisius',          1999, '978-979-413-156-7', 'Filsafat',          2, 1),
('BK-144', 'Etika',                                  'K. Bertens',               'Gramedia',          2013, '978-979-22-0222-4', 'Filsafat',          2, 2),
('BK-145', 'Epistemologi',                           'Musa Asy\'arie',           'LESFI',             1992, '978-979-9489-01-4', 'Filsafat',          1, 1),
('BK-146', 'Tafsir Al-Mishbah Jilid 1',              'M. Quraish Shihab',        'Lentera Hati',      2002, '978-979-9481-00-6', 'Agama',             2, 2),
('BK-147', 'Tafsir Al-Mishbah Jilid 2',              'M. Quraish Shihab',        'Lentera Hati',      2002, '978-979-9481-01-3', 'Agama',             2, 2),
('BK-148', 'Fiqh Islam',                             'Sulaiman Rasjid',          'Sinar Baru Algensindo',2010,'978-979-403-106-6','Agama',            2, 2),
('BK-149', 'Riyadhus Shalihin',                      'Imam Nawawi',              'Mizan',             2000, '978-979-433-556-5', 'Agama',             2, 1),
('BK-150', 'Ihya Ulumuddin Jilid 1',                 'Al-Ghazali',               'Pustaka Amani',     2003, '978-979-592-501-0', 'Agama',             2, 2),
('BK-151', 'Kristologi Islam',                       'Ahmad Deedat',             'Pustaka Al-Kautsar',1999, '978-979-592-502-7', 'Agama',             1, 1),
('BK-152', 'Indahnya Islam',                         'Aidh al-Qarni',            'Qisthi Press',      2003, '978-979-592-503-4', 'Agama',             2, 2),
('BK-153', 'Pemuda Islam Mengubah Dunia',            'Salim A. Fillah',          'Pro-U Media',       2010, '978-979-9504-38-2', 'Agama',             2, 2),
('BK-154', 'Manajemen Qalbu',                        'Abdullah Gymnastiar',      'MQ Publishing',     2002, '978-979-979-100-5', 'Agama',             2, 1),
('BK-155', 'The Power of Positive Thinking',         'Norman Vincent Peale',     'GPU',               1952, '978-979-22-4000-4', 'Pengembangan Diri', 2, 2),
-- Pengembangan Diri (BK-156 s/d BK-170)
('BK-156', 'Rich Dad Poor Dad',                      'Robert T. Kiyosaki',       'GPU',               1997, '978-979-22-4001-1', 'Pengembangan Diri', 3, 3),
('BK-157', '7 Habits of Highly Effective People',    'Stephen R. Covey',         'Binarupa Aksara',   1989, '978-979-587-401-2', 'Pengembangan Diri', 2, 2),
('BK-158', 'How to Win Friends and Influence People','Dale Carnegie',            'GPU',               1936, '978-979-22-4002-8', 'Pengembangan Diri', 2, 2),
('BK-159', 'Think and Grow Rich',                    'Napoleon Hill',            'GPU',               1937, '978-979-22-4003-5', 'Pengembangan Diri', 2, 1),
('BK-160', 'The Magic of Thinking Big',              'David J. Schwartz',        'GPU',               1959, '978-979-22-4004-2', 'Pengembangan Diri', 2, 2),
('BK-161', 'Mindset: The New Psychology of Success', 'Carol S. Dweck',           'GPU',               2006, '978-979-22-4005-9', 'Pengembangan Diri', 2, 2),
('BK-162', 'Grit',                                   'Angela Duckworth',         'GPU',               2016, '978-979-22-4006-6', 'Pengembangan Diri', 2, 2),
('BK-163', 'Deep Work',                              'Cal Newport',              'GPU',               2016, '978-979-22-4007-3', 'Pengembangan Diri', 2, 1),
('BK-164', 'The Subtle Art of Not Giving a F*ck',    'Mark Manson',              'GPU',               2016, '978-979-22-4008-0', 'Pengembangan Diri', 3, 3),
('BK-165', 'Start with Why',                         'Simon Sinek',              'GPU',               2009, '978-979-22-4009-7', 'Pengembangan Diri', 2, 2),
('BK-166', 'Zero to One',                            'Peter Thiel',              'GPU',               2014, '978-979-22-4010-3', 'Pengembangan Diri', 2, 2),
('BK-167', 'Outliers',                               'Malcolm Gladwell',         'GPU',               2008, '978-979-22-4011-0', 'Pengembangan Diri', 2, 2),
('BK-168', 'Tipping Point',                          'Malcolm Gladwell',         'GPU',               2000, '978-979-22-4012-7', 'Pengembangan Diri', 2, 1),
('BK-169', 'Blink',                                  'Malcolm Gladwell',         'GPU',               2005, '978-979-22-4013-4', 'Pengembangan Diri', 2, 2),
('BK-170', 'Essentialism',                           'Greg McKeown',             'GPU',               2014, '978-979-22-4014-1', 'Pengembangan Diri', 2, 2),
-- Bahasa & Sastra (BK-171 s/d BK-185)
('BK-171', 'Tata Bahasa Baku Bahasa Indonesia',      'Hasan Alwi et al.',        'Balai Pustaka',     2003, '978-979-666-400-3', 'Bahasa',            2, 2),
('BK-172', 'Kamus Besar Bahasa Indonesia',           'Tim Penyusun KBBI',        'Balai Pustaka',     2016, '978-979-666-401-0', 'Bahasa',            3, 3),
('BK-173', 'Bahasa Indonesia untuk Mahasiswa',       'Widjono',                  'Grasindo',          2012, '978-979-0250-50-9', 'Bahasa',            2, 2),
('BK-174', 'Pengantar Linguistik Umum',              'Henry Guntur Tarigan',     'Angkasa',           2009, '978-979-665-100-2', 'Bahasa',            2, 1),
('BK-175', 'Menulis Karya Ilmiah',                   'Gorys Keraf',              'Gramedia',          2010, '978-979-22-1600-8', 'Bahasa',            2, 2),
('BK-176', 'Retorika Modern',                        'Gorys Keraf',              'Gramedia',          2004, '978-979-22-1601-5', 'Bahasa',            2, 2),
('BK-177', 'Stilistika',                             'Gorys Keraf',              'Gramedia',          2004, '978-979-22-1602-2', 'Bahasa',            1, 1),
('BK-178', 'Puisi dan Apresiasi Sastra',             'Herman J. Waluyo',         'Erlangga',          2003, '978-602-241-400-3', 'Bahasa',            2, 2),
('BK-179', 'Teori Drama dan Pengajarannya',          'Herman J. Waluyo',         'Hanindita',         2003, '978-979-487-300-9', 'Bahasa',            2, 2),
('BK-180', 'Sejarah Sastra Indonesia',               'Jacob Sumardjo',           'Rosda',             2004, '978-979-692-300-5', 'Bahasa',            2, 1),
('BK-181', 'Oxford Advanced Learner Dictionary',     'A.S. Hornby',              'Oxford',            2015, '978-0-19-479899-0', 'Bahasa',            2, 2),
('BK-182', 'English Grammar in Use',                 'Raymond Murphy',           'Cambridge',         2012, '978-0-521-18906-4', 'Bahasa',            2, 2),
('BK-183', 'Practical English Usage',                'Michael Swan',             'Oxford',            2005, '978-0-19-442098-3', 'Bahasa',            2, 2),
('BK-184', 'Linguistik Terapan',                     'Soenjono Dardjowidjojo',   'Yayasan Obor',      2003, '978-979-461-852-7', 'Bahasa',            1, 1),
('BK-185', 'Semantik: Teori dan Analisis',           'Aminuddin',                'Sinar Baru',        2003, '978-979-403-107-3', 'Bahasa',            2, 2),
-- Kesehatan & Olahraga (BK-186 s/d BK-200)
('BK-186', 'Anatomi dan Fisiologi Manusia',          'Evelyn Pearce',            'Gramedia',          2009, '978-979-22-4100-1', 'Kesehatan',         2, 2),
('BK-187', 'Ilmu Kesehatan Masyarakat',              'Soekidjo Notoatmodjo',     'Rineka Cipta',      2012, '978-979-518-100-3', 'Kesehatan',         2, 2),
('BK-188', 'Gizi dan Kesehatan',                     'Sunita Almatsier',         'Gramedia',          2010, '978-979-22-4101-8', 'Kesehatan',         2, 1),
('BK-189', 'Psikologi Kesehatan',                    'Bart Smet',                'Grasindo',          1994, '978-979-0250-51-6', 'Kesehatan',         2, 2),
('BK-190', 'Keperawatan Dasar',                      'Kozier & Erb',             'Erlangga',          2011, '978-602-241-401-0', 'Kesehatan',         2, 2),
('BK-191', 'Farmakologi dan Toksikologi',            'Sulistia G. Ganiswara',    'FK UI',             2007, '978-979-496-300-2', 'Kesehatan',         1, 1),
('BK-192', 'Fisiologi Olahraga',                     'Len Kravitz',              'Rajawali Sport',    2004, '978-979-769-302-5', 'Olahraga',          2, 2),
('BK-193', 'Dasar-Dasar Pendidikan Jasmani',         'Rusli Lutan',              'Depdiknas',         2001, '978-979-904-000-1', 'Olahraga',          2, 2),
('BK-194', 'Sepak Bola: Teknik dan Taktik',          'Soekatamsi',               'Tiga Serangkai',    2004, '978-979-858-100-8', 'Olahraga',          2, 1),
('BK-195', 'Bulu Tangkis: Panduan Lengkap',          'Herman Subarjah',          'FPOK UPI',          2000, '978-979-904-001-8', 'Olahraga',          2, 2),
('BK-196', 'Renang: Teknik Dasar dan Lanjutan',      'David Haller',             'Pionir Jaya',       2007, '978-979-035-100-3', 'Olahraga',          2, 2),
('BK-197', 'Seni Beladiri Pencak Silat',             'IPSI',                     'Bina Cipta',        2000, '978-979-547-100-6', 'Olahraga',          2, 2),
('BK-198', 'Basket: Strategi dan Latihan',           'Danny Kosasih',            'Karmedia',          2008, '978-979-904-002-5', 'Olahraga',          2, 1),
('BK-199', 'Kesehatan Mental',                       'Kartini Kartono',          'Rajawali Press',    2000, '978-979-769-303-2', 'Kesehatan',         2, 2),
('BK-200', 'Psikologi Perkembangan',                 'Hurlock',                  'Erlangga',          2010, '978-602-241-402-7', 'Kesehatan',         2, 2);

-- =====================================================
--  DATA: PEMINJAMAN (18 transaksi)
-- =====================================================
INSERT INTO peminjaman (id_pinjam, id_siswa, id_buku, tanggal_pinjam, durasi_hari, batas_kembali, status) VALUES
-- Aktif / Dipinjam
('PJ-101', 1,  1,  '2026-06-28', 7,  '2026-07-05', 'Dipinjam'),
('PJ-104', 4,  5,  '2026-07-01', 7,  '2026-07-08', 'Dipinjam'),
('PJ-107', 6,  11, '2026-07-02', 7,  '2026-07-09', 'Dipinjam'),
('PJ-108', 7,  19, '2026-07-03', 14, '2026-07-17', 'Dipinjam'),
('PJ-109', 8,  18, '2026-07-04', 7,  '2026-07-11', 'Dipinjam'),
-- Sudah dikembalikan
('PJ-102', 2,  2,  '2026-06-20', 7,  '2026-06-27', 'Dikembalikan'),
('PJ-103', 3,  6,  '2026-06-12', 7,  '2026-06-19', 'Dikembalikan'),
('PJ-105', 1,  7,  '2026-05-10', 7,  '2026-05-17', 'Dikembalikan'),
('PJ-110', 9,  8,  '2026-06-01', 7,  '2026-06-08', 'Dikembalikan'),
('PJ-111', 10, 12, '2026-05-25', 7,  '2026-06-01', 'Dikembalikan'),
('PJ-112', 2,  14, '2026-05-15', 7,  '2026-05-22', 'Dikembalikan'),
('PJ-113', 4,  9,  '2026-04-10', 7,  '2026-04-17', 'Dikembalikan'),
('PJ-114', 6,  3,  '2026-04-20', 7,  '2026-04-27', 'Dikembalikan'),
-- Terlambat
('PJ-106', 3,  4,  '2026-05-20', 7,  '2026-05-27', 'Terlambat'),
('PJ-115', 7,  16, '2026-05-01', 7,  '2026-05-08', 'Terlambat'),
-- Hilang
('PJ-116', 9,  13, '2026-03-10', 7,  '2026-03-17', 'Hilang'),
-- Lagi pinjam (anggota 5 non-aktif tapi sudah pernah pinjam sebelumnya)
('PJ-117', 8,  20, '2026-06-15', 7,  '2026-06-22', 'Dikembalikan'),
('PJ-118', 10, 17, '2026-06-18', 7,  '2026-06-25', 'Dikembalikan');

-- =====================================================
--  DATA: PENGEMBALIAN (12 log)
-- =====================================================
INSERT INTO pengembalian (id_kembali, id_peminjaman, tanggal_kembali, kondisi_buku, denda, keterangan) VALUES
('KB-201', 6,  '2026-06-25', 'Baik',        0.00,     NULL),
('KB-202', 7,  '2026-06-18', 'Baik',        0.00,     'Dikembalikan lebih awal'),
('KB-203', 8,  '2026-05-17', 'Baik',        0.00,     NULL),
('KB-204', 14, '2026-06-05', 'Rusak Ringan', 9000.00, 'Terlambat 9 hari, denda Rp1.000/hari'),
('KB-205', 9,  '2026-06-09', 'Baik',        0.00,     NULL),
('KB-206', 10, '2026-06-02', 'Baik',        0.00,     NULL),
('KB-207', 11, '2026-05-23', 'Baik',        0.00,     NULL),
('KB-208', 12, '2026-04-18', 'Baik',        0.00,     NULL),
('KB-209', 13, '2026-04-28', 'Baik',        0.00,     NULL),
('KB-210', 15, '2026-05-18', 'Rusak Berat', 21000.00, 'Terlambat 10 hari + kerusakan buku'),
('KB-211', 17, '2026-06-22', 'Baik',        0.00,     NULL),
('KB-212', 18, '2026-06-26', 'Baik',        0.00,     NULL);

-- Catatan: PJ-116 (Hilang) tidak memiliki log pengembalian
-- Stok BK-013 dikurangi 1 karena hilang
UPDATE buku SET stok_tersedia = stok_tersedia - 1 WHERE kode_buku = 'BK-013';
