// T-SQL Final Çalışma Rehberi - Tüm Konu Verileri, Sözel Kartlar ve Boşluk Doldurma Soruları

window.SQL_SCHEMA_TABLES = [
  {
    name: "dbo.Kategoriler",
    rows: "4 kayıt",
    cols: [
      { name: "KategoriID", type: "INT IDENTITY(1,1)", tag: "PK" },
      { name: "KategoriAdi", type: "NVARCHAR(100) UNIQUE", tag: "" }
    ]
  },
  {
    name: "dbo.Urunler",
    rows: "10 kayıt",
    cols: [
      { name: "UrunID", type: "INT IDENTITY(1,1)", tag: "PK" },
      { name: "KategoriID", type: "INT", tag: "FK" },
      { name: "UrunAdi", type: "NVARCHAR(150)", tag: "" },
      { name: "BirimFiyat", type: "DECIMAL(10,2) CHECK(>0)", tag: "" },
      { name: "StokMiktari", type: "INT DEFAULT 0 CHECK(>=0)", tag: "" },
      { name: "AktifMi", type: "BIT DEFAULT 1", tag: "" }
    ]
  },
  {
    name: "dbo.Musteriler",
    rows: "6 kayıt",
    cols: [
      { name: "MusteriID", type: "INT IDENTITY(1,1)", tag: "PK" },
      { name: "Ad / Soyad", type: "NVARCHAR(50)", tag: "" },
      { name: "Eposta", type: "VARCHAR(120) UNIQUE", tag: "" },
      { name: "Sehir", type: "NVARCHAR(50)", tag: "" },
      { name: "Bakiye", type: "DECIMAL(12,2) CHECK(>=0)", tag: "" },
      { name: "KayitTarihi", type: "DATETIME DEFAULT GETDATE()", tag: "" }
    ]
  },
  {
    name: "dbo.Siparisler",
    rows: "10.000 kayıt",
    cols: [
      { name: "SiparisID", type: "INT IDENTITY(1,1)", tag: "PK" },
      { name: "MusteriID", type: "INT", tag: "FK" },
      { name: "SiparisTarihi", type: "DATETIME DEFAULT GETDATE()", tag: "" },
      { name: "KargoUcreti", type: "DECIMAL(8,2) DEFAULT 0", tag: "" },
      { name: "Durum", type: "NVARCHAR(30) DEFAULT 'Tamamlandı'", tag: "" }
    ]
  },
  {
    name: "dbo.SiparisDetay",
    rows: "20.000 kayıt",
    cols: [
      { name: "DetayID", type: "INT IDENTITY(1,1)", tag: "PK" },
      { name: "SiparisID", type: "INT", tag: "FK" },
      { name: "UrunID", type: "INT", tag: "FK" },
      { name: "Adet", type: "INT CHECK(Adet > 0)", tag: "" },
      { name: "BirimFiyat", type: "DECIMAL(10,2) CHECK(>0)", tag: "" }
    ]
  },
  {
    name: "dbo.UrunFiyatLog",
    rows: "Audit Tablosu",
    cols: [
      { name: "LogID", type: "INT IDENTITY(1,1)", tag: "PK" },
      { name: "UrunID", type: "INT", tag: "" },
      { name: "EskiFiyat", type: "DECIMAL(10,2)", tag: "" },
      { name: "YeniFiyat", type: "DECIMAL(10,2)", tag: "" },
      { name: "DegistirenKullanici", type: "NVARCHAR(100)", tag: "" },
      { name: "DegismeTarihi", type: "DATETIME DEFAULT GETDATE()", tag: "" }
    ]
  }
];

window.SQL_EXERCISES = [
  // --- BÖLÜM 0: ŞEMA & WHILE ---
  {
    id: "DB-1",
    topicId: "schema",
    difficulty: "KOLAY",
    title: "Kısıtlı Tablo Oluşturma (PK, CHECK, DEFAULT, FK)",
    prompt: "dbo.Urunler tablosunu otomatik artan PK, pozitif fiyat kısıtı, varsayılan aktiflik ve KategoriID yabancı anahtarıyla tamamlayın.",
    template: `CREATE TABLE dbo.Urunler (
    UrunID INT {{0}} IDENTITY(1,1),
    KategoriID INT NOT NULL,
    UrunAdi NVARCHAR(150) NOT NULL,
    BirimFiyat DECIMAL(10,2) NOT NULL {{1}} (BirimFiyat > 0),
    StokMiktari INT NOT NULL {{2}} 0 CHECK (StokMiktari >= 0),
    AktifMi BIT NOT NULL DEFAULT 1,
    CONSTRAINT FK_Urunler_Kategoriler {{3}} (KategoriID) {{4}} dbo.Kategoriler(KategoriID)
);`,
    blanks: [
      { answer: "PRIMARY KEY", hint: "Birincil anahtar kısıtı" },
      { answer: "CHECK", hint: "Koşul doğrulama kısıtı" },
      { answer: "DEFAULT", hint: "Varsayılan değer atama anahtar kelimesi" },
      { answer: "FOREIGN KEY", hint: "Yabancı anahtar kısıtı" },
      { answer: "REFERENCES", hint: "Bağlanılacak ana tabloyu gösteren kelime" }
    ],
    explanation: "Tablo tasarımında kimlik için PRIMARY KEY, değer aralığı için CHECK, başlangıç değeri için DEFAULT ve ilişki için FOREIGN KEY (...) REFERENCES ... kullanılır."
  },
  {
    id: "DB-2",
    topicId: "schema",
    difficulty: "ORTA",
    title: "WHILE Döngüsü ile Yığın Veri ve SCOPE_IDENTITY()",
    prompt: "10.000 sipariş ve detay üretirken işlemi tek transaction içine alın, yeni eklenen SiparisID değerini yakalayın ve sayacı artırın.",
    template: `SET NOCOUNT ON;
DECLARE @i INT = 1, @SonSiparisID INT;

{{0}} TRANSACTION;
{{1}} @i <= 10000
BEGIN
    INSERT INTO dbo.Siparisler (MusteriID, SiparisTarihi, KargoUcreti, Durum)
    VALUES (((@i % 6) + 1), DATEADD(MINUTE, -(@i * 15), GETDATE()), 0.00, N'Tamamlandı');

    SET @SonSiparisID = {{2}};
    -- Detay satırları @SonSiparisID ile eklenir...
    {{3}} @i = @i + 1;
END;
{{4}} TRANSACTION;`,
    blanks: [
      { answer: "BEGIN", hint: "Transaction başlatma kelimesi" },
      { answer: "WHILE", hint: "T-SQL döngü anahtar kelimesi" },
      { answer: "SCOPE_IDENTITY()", aliases: ["SCOPE_IDENTITY ()"], hint: "Aynı kapsamda son eklenen IDENTITY değerini döndüren fonksiyon" },
      { answer: "SET", hint: "Değişken değeri atama kelimesi" },
      { answer: "COMMIT", hint: "Transaction'ı kalıcı olarak onaylama kelimesi" }
    ],
    explanation: "Toplu INSERT işlemlerini tek BEGIN TRANSACTION ... COMMIT TRANSACTION içine almak disk yazımını azaltarak performansı katlar. SCOPE_IDENTITY() ise son eklenen kimlik değerini güvenle verir."
  },

  // --- BÖLÜM 1: STORED PROCEDURE ---
  {
    id: "SP-1",
    topicId: "sp",
    difficulty: "KOLAY",
    title: "Temel Parametreli Stored Procedure (usp_SehreGoreMusteriler)",
    prompt: "Belirtilen şehre göre müşterileri listeleyen saklı yordamı oluşturun ve 'Ordu' için çalıştırın.",
    template: `{{0}} PROCEDURE dbo.usp_SehreGoreMusteriler
    @Sehir NVARCHAR(50)
{{1}}
BEGIN
    {{2}};
    SELECT MusteriID, Ad, Soyad, Eposta, Bakiye
    FROM dbo.Musteriler
    WHERE Sehir = {{3}}
    ORDER BY Ad, Soyad;
END;
GO

{{4}} dbo.usp_SehreGoreMusteriler @Sehir = N'Ordu';`,
    blanks: [
      { answer: "CREATE OR ALTER", aliases: ["CREATE"], hint: "Yoksa oluştur, varsa güncelle ifadesi" },
      { answer: "AS", hint: "Prosedür gövdesini başlatmadan önce yazılan kelime" },
      { answer: "SET NOCOUNT ON", hint: "'X rows affected' mesajını kapatan komut" },
      { answer: "@Sehir", hint: "Gelen şehir parametresi" },
      { answer: "EXEC", aliases: ["EXECUTE"], hint: "Stored Procedure çağırma komutu" }
    ],
    explanation: "CREATE OR ALTER PROCEDURE ile yordam tanımlanır, SET NOCOUNT ON ile gereksiz ağ paketleri kapatılır ve EXEC (veya EXECUTE) ile çağrılır."
  },
  {
    id: "SP-3",
    topicId: "sp",
    difficulty: "ORTA",
    title: "Opsiyonel (Varsayılan Değerli) Parametreler (usp_UrunAra)",
    prompt: "@KategoriID ve @MinFiyat NULL gönderilirse ilgili filtreyi atlayan prosedürü tamamlayın.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_UrunAra
    @KategoriID INT = {{0}},
    @MinFiyat DECIMAL(10,2) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SELECT u.UrunID, k.KategoriAdi, u.UrunAdi, u.BirimFiyat
    FROM dbo.Urunler u
    {{1}} dbo.Kategoriler k ON u.KategoriID = k.KategoriID
    WHERE (@KategoriID {{2}} OR u.KategoriID = @KategoriID)
      AND (@MinFiyat IS NULL {{3}} u.BirimFiyat >= @MinFiyat)
    ORDER BY u.BirimFiyat DESC;
END;`,
    blanks: [
      { answer: "NULL", hint: "Opsiyonel parametre varsayılan değeri" },
      { answer: "INNER JOIN", aliases: ["JOIN"], hint: "İki tabloyu eşleşen kayıtlarla birleştirme" },
      { answer: "IS NULL", hint: "Parametrenin boş olup olmadığını kontrol eder (= NULL yazılmaz!)" },
      { answer: "OR", hint: "NULL ise veya koşul sağlanıyorsa anlamındaki mantıksal bağlaç" }
    ],
    explanation: "T-SQL'de NULL karşılaştırması asla '=' ile değil 'IS NULL' ile yapılır. (@Param IS NULL OR Kolon = @Param) kalıbı opsiyonel filtrelemenin standart desenidir."
  },
  {
    id: "SP-4",
    topicId: "sp",
    difficulty: "ORTA",
    title: "OUTPUT Parametresi ile Çoklu Değer Döndürme (usp_MusteriOzet)",
    prompt: "Bir müşterinin toplam sipariş sayısını ve toplam kargo ücretini OUTPUT parametreleriyle dışarı döndürün ve çağırın.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_MusteriOzet
    @MusteriID INT,
    @SiparisSayisi INT {{0}},
    @ToplamKargo DECIMAL(12,2) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        @SiparisSayisi = {{1}},
        @ToplamKargo = {{2}}(SUM(KargoUcreti), 0)
    FROM dbo.Siparisler
    WHERE MusteriID = @MusteriID;
END;
GO

DECLARE @Adet INT, @Kargo DECIMAL(12,2);
EXEC dbo.usp_MusteriOzet
    @MusteriID = 1,
    @SiparisSayisi = @Adet {{3}},
    @ToplamKargo = @Kargo OUTPUT;`,
    blanks: [
      { answer: "OUTPUT", aliases: ["OUT"], hint: "Çıkış parametresi anahtar kelimesi" },
      { answer: "COUNT(*)", aliases: ["COUNT(1)", "COUNT(SiparisID)"], hint: "Satır sayısını sayan toplama fonksiyonu" },
      { answer: "ISNULL", aliases: ["COALESCE"], hint: "NULL gelirse 0 döndüren fonksiyon" },
      { answer: "OUTPUT", aliases: ["OUT"], hint: "Çağrı sırasında da yazılması zorunlu olan kelime!" }
    ],
    explanation: "En büyük sınav tuzağı: OUTPUT kelimesi hem prosedür tanımında hem de EXEC çağrısında yazılmalıdır! Çağrıda unutulursa değişken NULL kalır."
  },
  {
    id: "SP-5",
    topicId: "sp",
    difficulty: "ZOR",
    title: "TRY...CATCH, THROW ve SCOPE_IDENTITY() (usp_KategoriEkle)",
    prompt: "Boş veya tekrarlı kategori adını engelleyip özel hata fırlatan, başarılıysa yeni ID'yi döndüren prosedürü tamamlayın.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_KategoriEkle
    @KategoriAdi NVARCHAR(100),
    @YeniID INT OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    {{0}}
        IF NULLIF(LTRIM(RTRIM(@KategoriAdi)), N'') IS NULL
            {{1}} 50101, N'Kategori adı boş bırakılamaz!', 1;

        IF {{2}} (SELECT 1 FROM dbo.Kategoriler WHERE KategoriAdi = @KategoriAdi)
            THROW 50102, N'Bu kategori adı zaten mevcut!', 1;

        INSERT INTO dbo.Kategoriler (KategoriAdi) VALUES (LTRIM(RTRIM(@KategoriAdi)));
        SET @YeniID = {{3}};
    END TRY
    {{4}}
        SET @YeniID = -1;
        {{5}}; -- Hatayı çağıran uygulamaya da iletir
    END CATCH;
END;`,
    blanks: [
      { answer: "BEGIN TRY", hint: "Hata yakalama bloğunun başlangıcı" },
      { answer: "THROW", hint: "50000+ kodlu özel hata fırlatma komutu" },
      { answer: "EXISTS", hint: "Alt sorguda kayıt var mı kontrolü" },
      { answer: "SCOPE_IDENTITY()", aliases: ["SCOPE_IDENTITY ()"], hint: "Yeni eklenen KategoriID değerini alır" },
      { answer: "BEGIN CATCH", hint: "Hata oluştuğunda çalışan blok" },
      { answer: "THROW", hint: "Parametresiz yazılınca yakalanan hatayı aynen yukarı iletir" }
    ],
    explanation: "THROW 50000 ve üzeri hata numaralarıyla özel hata fırlatır. CATCH içinde tek başına 'THROW;' yazmak orijinal hatayı çağıran uygulamaya da iletir."
  },

  // --- BÖLÜM 2: USER-DEFINED FUNCTIONS ---
  {
    id: "UDF-1",
    topicId: "udf",
    difficulty: "KOLAY",
    title: "Scalar UDF (%20 KDV Hesaplama - fn_KdvliFiyat)",
    prompt: "Verilen fiyat için %20 KDV dahil tutar döndüren Scalar Function yazın ve SELECT içinde çağırın.",
    template: `CREATE OR ALTER {{0}} dbo.fn_KdvliFiyat (@Fiyat DECIMAL(10,2))
{{1}} DECIMAL(12,2)
AS
BEGIN
    {{2}} @Fiyat * 1.20;
END;
GO

SELECT UrunAdi, BirimFiyat, {{3}}.fn_KdvliFiyat(BirimFiyat) AS KdvliTutar
FROM dbo.Urunler;`,
    blanks: [
      { answer: "FUNCTION", hint: "Fonksiyon tanımlama anahtar kelimesi" },
      { answer: "RETURNS", hint: "Dönüş veri tipini bildiren kelime (sonunda S var!)" },
      { answer: "RETURN", hint: "Değeri geri döndüren komut" },
      { answer: "dbo", hint: "Scalar fonksiyon çağrılırken yazılması zorunlu şema öneki" }
    ],
    explanation: "Fonksiyon tanımında dönüş tipi 'RETURNS', içeride değer döndürme ise 'RETURN' ile yazılır. Scalar UDF çağrılırken 'dbo.' şema adı zorunludur."
  },
  {
    id: "UDF-3",
    topicId: "udf",
    difficulty: "ORTA",
    title: "Inline Table-Valued Function (ITVF - fn_KategoriUrunleri)",
    prompt: "Girilen @KategoriID değerine ait aktif ürünleri tablo olarak döndüren yüksek performanslı Inline TVF'yi tamamlayın.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_KategoriUrunleri (@KategoriID INT)
{{0}}
AS
{{1}} (
    SELECT UrunID, UrunAdi, BirimFiyat, StokMiktari
    FROM dbo.Urunler
    WHERE KategoriID = @KategoriID AND {{2}}
);
GO

SELECT * {{3}} dbo.fn_KategoriUrunleri(1);`,
    blanks: [
      { answer: "RETURNS TABLE", hint: "Inline TVF dönüş bildirimi (tablo değişkeni YOK)" },
      { answer: "RETURN", hint: "BEGIN...END olmadan doğrudan SELECT döndürür" },
      { answer: "AktifMi = 1", aliases: ["AktifMi=1"], hint: "Sadece aktif ürünleri filtreleme koşulu" },
      { answer: "FROM", hint: "Tablo döndüren fonksiyonlar tablo gibi burada kullanılır" }
    ],
    explanation: "Inline TVF'de BEGIN...END bloğu bulunmaz! Sadece 'RETURNS TABLE AS RETURN (SELECT ...)' yazılır. Query Optimizer bu sorguyu ana sorguyla birleştirip (inline) indeksleri kullanabilir."
  },
  {
    id: "UDF-5",
    topicId: "udf",
    difficulty: "ZOR",
    title: "Multi-Statement TVF (Müşteri Segment Raporu)",
    prompt: "İptal olmayan siparişlerden müşteri harcamasını hesaplayıp VIP / Altın / Standart olarak sınıflandıran Multi-Statement TVF'yi tamamlayın.",
    template: `CREATE OR ALTER FUNCTION dbo.fn_MusteriSegmentRaporu ()
RETURNS {{0}} TABLE (
    MusteriID INT,
    AdSoyad NVARCHAR(101),
    ToplamHarcama DECIMAL(14,2),
    Segment NVARCHAR(20)
)
AS
BEGIN
    {{1}} @Rapor (MusteriID, AdSoyad, ToplamHarcama, Segment)
    SELECT
        m.MusteriID,
        m.Ad + N' ' + m.Soyad,
        ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) AS ToplamHarcama,
        {{2}}
            WHEN ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) >= 50000 THEN N'VIP'
            WHEN ISNULL(SUM(sd.Adet * sd.BirimFiyat), 0) >= 15000 THEN N'Altın'
            ELSE N'Standart'
        END
    FROM dbo.Musteriler m
    {{3}} dbo.Siparisler s ON m.MusteriID = s.MusteriID AND s.Durum <> N'İptal'
    LEFT JOIN dbo.SiparisDetay sd ON s.SiparisID = sd.SiparisID
    {{4}} m.MusteriID, m.Ad, m.Soyad;
    {{5}};
END;`,
    blanks: [
      { answer: "@Rapor", hint: "Döndürülecek tablo değişkeni adı" },
      { answer: "INSERT INTO", hint: "Tablo değişkenini doldurma komutu" },
      { answer: "CASE", hint: "Koşullu sınıflandırma ifadesi" },
      { answer: "LEFT JOIN", aliases: ["LEFT OUTER JOIN"], hint: "Siparişi olmayan müşterileri de kaybetmemek için birleştirme türü" },
      { answer: "GROUP BY", hint: "SUM fonksiyonu için gruplama ifadesi" },
      { answer: "RETURN", hint: "Multi-Statement TVF sonunda tek başına yazılır" }
    ],
    explanation: "Multi-Statement TVF'de @Tablo şeması RETURNS içinde tanımlanır, BEGIN...END içinde INSERT INTO ile doldurulur ve en sonda boş 'RETURN;' yazılır. Hiç siparişi olmayan müşterileri de görmek için LEFT JOIN kullanılır."
  },

  // --- BÖLÜM 3: INDEX MİMARİSİ ---
  {
    id: "IDX-3",
    topicId: "index",
    difficulty: "ORTA",
    title: "Covering Index (INCLUDE ile Key Lookup Sıfırlama)",
    prompt: "Son 7 günün siparişlerini çekerken oluşan Key Lookup maliyetini sıfırlayan Covering Index'i tamamlayın.",
    template: `-- İlgili sorgu:
-- SELECT SiparisID, MusteriID, KargoUcreti
-- FROM dbo.Siparisler
-- WHERE SiparisTarihi >= DATEADD(DAY, -7, GETDATE());

CREATE {{0}} INDEX IX_Siparisler_Tarih_Covering
{{1}} dbo.Siparisler ({{2}} ASC)
{{3}} (MusteriID, KargoUcreti);`,
    blanks: [
      { answer: "NONCLUSTERED", hint: "Ayrı B-Tree yapısında kurulan indeks türü" },
      { answer: "ON", hint: "İndeksin kurulacağı tabloyu belirten kelime" },
      { answer: "SiparisTarihi", hint: "WHERE koşulunda filtrelenen anahtar kolon" },
      { answer: "INCLUDE", hint: "Sorgudaki diğer kolonları yaprak seviyesine ekleyip Key Lookup'ı bitiren anahtar kelime" }
    ],
    explanation: "WHERE koşulundaki SiparisTarihi anahtar kolon olur; SELECT'teki MusteriID ve KargoUcreti ise INCLUDE(...) ile yaprak seviyesine eklenerek 0 Key Lookup sağlanır (SiparisID zaten PK/Clustered anahtarı olduğu için yaprakta otomatik bulunur)."
  },
  {
    id: "IDX-5",
    topicId: "index",
    difficulty: "ZOR",
    title: "SARGable Sorgu + Filtered Index",
    prompt: "YEAR(SiparisTarihi) = 2026 yerine indeksi öldürmeyen SARGable tarih aralığını ve sadece 'İptal' kayıtları için Filtered Index'i tamamlayın.",
    template: `-- DOĞRU (SARGable tarih aralığı -> Index Seek):
SELECT SiparisID, MusteriID, SiparisTarihi
FROM dbo.Siparisler
WHERE SiparisTarihi {{0}} '2026-01-01' AND SiparisTarihi {{1}} '2027-01-01'
  AND Durum = N'İptal';

-- FILTERED INDEX (Yalnızca ~%10 İptal kayıtlarını indeksler):
CREATE NONCLUSTERED INDEX IX_Siparisler_Iptal_Filtered
ON dbo.Siparisler (SiparisTarihi)
{{2}} (MusteriID)
{{3}} Durum = N'İptal';`,
    blanks: [
      { answer: ">=", hint: "Yılın ilk gününü dahil eden operatör" },
      { answer: "<", hint: "Sonraki yılın ilk gününden küçük operatörü" },
      { answer: "INCLUDE", hint: "MusteriID için Key Lookup önleyen ekleme" },
      { answer: "WHERE", hint: "Filtered Index oluşturan filtre kelimesi" }
    ],
    explanation: "WHERE içinde kolona fonksiyon uygulamak (YEAR(SiparisTarihi)=2026) sorguyu Non-SARGable yapar ve Index Scan'e zorlar. Aralık (>= ve <) kullanımı Index Seek sağlar. İndeks sonuna WHERE eklemek ise Filtered Index oluşturur."
  },

  // --- BÖLÜM 4: DML TRIGGERS ---
  {
    id: "TRG-3",
    topicId: "trigger",
    difficulty: "ORTA",
    title: "Audit Log Trigger (AFTER UPDATE + INSERTED/DELETED)",
    prompt: "dbo.Urunler tablosunda BirimFiyat gerçekten değiştiğinde eski ve yeni fiyatı loglayan tetikleyiciyi tamamlayın.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_UrunFiyatDenetim
ON dbo.Urunler
{{0}}
AS
BEGIN
    SET NOCOUNT ON;
    IF {{1}}(BirimFiyat)
    BEGIN
        INSERT INTO dbo.UrunFiyatLog (UrunID, EskiFiyat, YeniFiyat, DegistirenKullanici)
        SELECT i.UrunID, d.BirimFiyat, i.BirimFiyat, {{2}}
        FROM {{3}} i
        INNER JOIN {{4}} d ON i.UrunID = d.UrunID
        WHERE i.BirimFiyat {{5}} d.BirimFiyat;
    END;
END;`,
    blanks: [
      { answer: "AFTER UPDATE", aliases: ["FOR UPDATE"], hint: "Güncelleme tamamlandıktan sonra çalışan trigger türü" },
      { answer: "UPDATE", hint: "Belirli bir kolonun UPDATE komutunda yer alıp almadığını kontrol eden fonksiyon" },
      { answer: "SUSER_SNAME()", aliases: ["SUSER_SNAME ()", "SYSTEM_USER"], hint: "Değişikliği yapan SQL kullanıcısını döndüren fonksiyon" },
      { answer: "INSERTED", hint: "UPDATE sonrası yeni değerleri tutan sanal tablo" },
      { answer: "DELETED", hint: "UPDATE öncesi eski değerleri tutan sanal tablo" },
      { answer: "<>", aliases: ["!="], hint: "Fiyat gerçekten değiştiyse (eşit değilse) operatörü" }
    ],
    explanation: "SQL Server'da UPDATED tablosu yoktur! Eski değer DELETED, yeni değer INSERTED tablosundadır. Çoklu güncellemelere karşı daima JOIN ile Set-Based yazılır."
  },
  {
    id: "TRG-4",
    topicId: "trigger",
    difficulty: "ORTA",
    title: "Soft-Delete Trigger (INSTEAD OF DELETE)",
    prompt: "dbo.Urunler tablosundan DELETE yapıldığında kaydı silmeyip AktifMi = 0 yapan tetikleyiciyi tamamlayın.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_UrunSoftDelete
ON dbo.Urunler
{{0}}
AS
BEGIN
    SET NOCOUNT ON;
    {{1}} u
    SET u.AktifMi = {{2}}
    FROM dbo.Urunler u
    INNER JOIN {{3}} d ON u.UrunID = d.UrunID;
END;`,
    blanks: [
      { answer: "INSTEAD OF DELETE", hint: "Silme işlemini baypas edip yerine çalışan trigger türü" },
      { answer: "UPDATE", hint: "Silmek yerine pasife çekme komutu" },
      { answer: "0", hint: "Pasif durumu temsil eden BIT değeri" },
      { answer: "DELETED", hint: "Silinmek istenen satırların tutulduğu sanal tablo" }
    ],
    explanation: "INSTEAD OF DELETE asıl silme komutunu iptal edip yerine kendi kodunu çalıştırır. Silinmek istenen satırların ID'leri DELETED sanal tablosundan JOIN ile alınır."
  },
  {
    id: "TRG-5",
    topicId: "trigger",
    difficulty: "ZOR",
    title: "Toplu Satış Uyumlu Stok Kontrol Trigger'ı (CTE + ROLLBACK)",
    prompt: "Tek seferde birden fazla satır eklendiğinde bile aynı ürünlerin toplam adedini hesaplayıp stok yetersizse işlemi geri alan tetikleyiciyi tamamlayın.",
    template: `CREATE OR ALTER TRIGGER dbo.trg_SiparisDetay_StokDus
ON dbo.SiparisDetay
{{0}}
AS
BEGIN
    SET NOCOUNT ON;
    ;WITH Satilan AS (
        SELECT UrunID, {{1}} AS ToplamAdet
        FROM {{2}}
        {{3}} UrunID
    )
    SELECT 1
    FROM dbo.Urunler u
    INNER JOIN Satilan s ON u.UrunID = s.UrunID
    WHERE u.StokMiktari < s.ToplamAdet;

    IF {{4}} > 0
    BEGIN
        RAISERROR(N'Yetersiz stok! Tüm sipariş işlemi geri alındı.', 16, 1);
        {{5}};
        RETURN;
    END;

    ;WITH Satilan AS (
        SELECT UrunID, SUM(Adet) AS ToplamAdet
        FROM INSERTED
        GROUP BY UrunID
    )
    UPDATE u
    SET u.StokMiktari = u.StokMiktari - s.ToplamAdet
    FROM dbo.Urunler u
    INNER JOIN Satilan s ON u.UrunID = s.UrunID;
END;`,
    blanks: [
      { answer: "AFTER INSERT", aliases: ["FOR INSERT"], hint: "Ekleme sonrası çalışan trigger" },
      { answer: "SUM(Adet)", hint: "Aynı ürüne ait toplam satış adedi" },
      { answer: "INSERTED", hint: "Yeni eklenen sipariş detay satırları" },
      { answer: "GROUP BY", hint: "Ürün bazında toplama yapmak için" },
      { answer: "@@ROWCOUNT", hint: "Bir önceki SELECT'ten dönen satır sayısını veren sistem değişkeni" },
      { answer: "ROLLBACK TRANSACTION", aliases: ["ROLLBACK", "ROLLBACK TRAN"], hint: "Tüm işlemi geri alan komut" }
    ],
    explanation: "Trigger komut (statement) başına 1 kez çalışır. Aynı INSERT içinde aynı üründen 2 satır gelirse GROUP BY ile toplam adedi bulmak zorunludur. Stok yetmezse ROLLBACK TRANSACTION işlemi tamamen geri alır."
  },

  // --- BÖLÜM 5: TRANSACTION & DEADLOCK ---
  {
    id: "TRN-5A",
    topicId: "transaction",
    difficulty: "ZOR",
    title: "Güvenli Bakiye Transferi - Kilit ve Validasyon (usp_GuvenliTransfer)",
    prompt: "XACT_ABORT, Race Condition önleyen satır kilidi ve yetersiz bakiye kontrolüyle transfer prosedürünün ilk yarısını tamamlayın.",
    template: `CREATE OR ALTER PROCEDURE dbo.usp_GuvenliTransfer
    @GonderenID INT, @AliciID INT, @Tutar DECIMAL(12,2)
AS
BEGIN
    SET NOCOUNT ON;
    SET {{0}} ON;

    BEGIN TRY
        {{1}};
        DECLARE @Bakiye DECIMAL(12,2);

        -- Race condition önlemek için satır düzeyinde güncelleme kilidi:
        SELECT @Bakiye = Bakiye
        FROM dbo.Musteriler WITH ({{2}}, {{3}})
        WHERE MusteriID = @GonderenID;

        IF @Bakiye IS NULL THROW 51001, N'Gönderen bulunamadı!', 1;
        IF @Bakiye < @Tutar {{4}} 51002, N'Yetersiz bakiye!', 1;`,
    blanks: [
      { answer: "XACT_ABORT", hint: "Runtime hatasında transaction'ı otomatik sonlandıran ayar" },
      { answer: "BEGIN TRANSACTION", aliases: ["BEGIN TRAN"], hint: "İşlemi başlatma komutu" },
      { answer: "UPDLOCK", hint: "Okurken başka güncelleme kilidini engelleyen hint" },
      { answer: "ROWLOCK", hint: "Kilidi tablo yerine satır düzeyinde tutan hint" },
      { answer: "THROW", hint: "Özel hata fırlatma komutu" }
    ],
    explanation: "SET XACT_ABORT ON kritik hatalarda açık transaction kalmasını önler. WITH (UPDLOCK, ROWLOCK) aynı hesaptan eşzamanlı iki çekim (Race Condition) yapılmasını engeller."
  },
  {
    id: "TRN-5B",
    topicId: "transaction",
    difficulty: "ZOR",
    title: "Güvenli Bakiye Transferi - COMMIT & XACT_STATE() CATCH",
    prompt: "Bakiye güncellemelerini, COMMIT adımını ve Error 3903 almadan güvenli ROLLBACK yapan CATCH bloğunu tamamlayın.",
    template: `        UPDATE dbo.Musteriler SET Bakiye = Bakiye - @Tutar WHERE MusteriID = @GonderenID;
        UPDATE dbo.Musteriler SET Bakiye = Bakiye + @Tutar WHERE MusteriID = @AliciID;
        IF {{0}} = 0 THROW 51003, N'Alıcı bulunamadı!', 1;

        {{1}};
    END TRY
    BEGIN CATCH
        IF {{2}} <> 0 {{3}};
        {{4}};
    END CATCH;
END;`,
    blanks: [
      { answer: "@@ROWCOUNT", hint: "Alıcı UPDATE satırının etkilenip etkilenmediğini kontrol eder" },
      { answer: "COMMIT TRANSACTION", aliases: ["COMMIT", "COMMIT TRAN"], hint: "Her iki UPDATE başarılıysa işlemi onaylar" },
      { answer: "XACT_STATE()", aliases: ["XACT_STATE ()"], hint: "Aktif (1) veya askıda (-1) transaction olup olmadığını kontrol eden fonksiyon" },
      { answer: "ROLLBACK TRANSACTION", aliases: ["ROLLBACK", "ROLLBACK TRAN"], hint: "Açık transaction varsa geri alır" },
      { answer: "THROW", hint: "Hatayı üst katmana fırlatır" }
    ],
    explanation: "Açık transaction yokken (XACT_STATE() = 0) ROLLBACK çağırmak Error 3903 üretir. Bu yüzden CATCH içinde daima 'IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;' yazılır."
  }
];

window.SQL_CONCEPT_QA = [
  {
    topicId: "sp",
    code: "SP - Soru 2",
    level: "KOLAY",
    q: "Saklı yordam içinde SET NOCOUNT ON; kullanmanın amacı nedir? Kullanıcı tanımlı prosedür isimlerinde neden sp_ öneki önerilmez?",
    a: "• <strong>SET NOCOUNT ON;</strong>: Her INSERT/UPDATE/DELETE sonrasında istemciye gönderilen 'X rows affected' bilgi paketini kapatarak ağ trafiğini azaltır ve C#/ADO.NET uygulamalarında gereksiz performans kaybını önler.<br>• <strong>sp_ Öneki</strong>: SQL Server, <code>sp_</code> ile başlayan bir prosedür çağrıldığında önce aktif veritabanına değil, her zaman <code>master</code> veritabanına bakar; bu da ekstra arama maliyeti ve isim çakışması riski doğurur. Kendi prosedürlerimizde <code>usp_</code> tercih edilir."
  },
  {
    topicId: "udf",
    code: "UDF - Soru 2",
    level: "KOLAY",
    q: "Bir User-Defined Function içinde neden INSERT, UPDATE, DELETE ve TRY...CATCH komutları kullanılamaz?",
    a: "Fonksiyonlar doğrudan <code>SELECT</code> ve <code>WHERE</code> sorgularının içinde satır bazlı hesaplama yapmak üzere tasarlanmıştır; veritabanı durumunda kalıcı değişiklik (side-effect) yapmamaları gerekir. Yan etki riski ve sorgu optimizasyonu güvenliği nedeniyle SQL Server, UDF içinde DML ve Transaction/TRY...CATCH bloklarını yasaklar."
  },
  {
    topicId: "udf",
    code: "UDF - Soru 4",
    level: "ORTA",
    q: "Inline TVF ile Multi-Statement TVF arasındaki temel fark nedir? Büyük tablolarda hangisi tercih edilmelidir?",
    a: "<strong>Inline TVF</strong> tek bir <code>RETURN (SELECT ...)</code> ifadesi içerir; SQL Server Query Optimizer bu sorguyu ana sorguyla birleştirip (inline eder) indeksleri doğrudan kullanabilir.<br><strong>Multi-Statement TVF</strong> ise <code>BEGIN...END</code> içinde bir tablo değişkenini (<code>@Tablo</code>) doldurur; bu değişken için istatistik tutulmadığından büyük tablolarda kötü Execution Plan üretebilir. Performans için daima <strong>Inline TVF</strong> tercih edilmelidir."
  },
  {
    topicId: "index",
    code: "IDX - Soru 1",
    level: "KOLAY",
    q: "Bir tabloda en fazla kaç adet Clustered Index bulunabilir? Neden? Hiç Clustered Index olmayan tabloya ne ad verilir?",
    a: "Bir tabloda en fazla <strong>1 adet Clustered Index</strong> bulunabilir; çünkü verinin disk üzerindeki fiziksel sıralamasını belirler (aynı satırları diske hem ada hem tarihe göre aynı anda dizmek imkânsızdır). Hiç Clustered Index olmayan tabloya <strong>Heap (Yığın)</strong> denir ve aramalar <code>Table Scan</code> olarak yapılır."
  },
  {
    topicId: "index",
    code: "IDX - Soru 2",
    level: "KOLAY",
    q: "Execution Plan'da hangi iki gözlem aracı kullanılır ve logical reads neyi ifade eder?",
    a: "SSMS'te <strong>Actual Execution Plan (Ctrl + M)</strong> ve <code>SET STATISTICS IO ON;</code> birlikte kullanılır. <code>logical reads</code>, sorgunun RAM (Buffer Pool) üzerinden okuduğu toplam <strong>8 KB Page</strong> sayısını ifade eder; iyi bir indeks bu sayıyı yüzlerden tek hanelere düşürür."
  },
  {
    topicId: "index",
    code: "IDX - Soru 4",
    level: "ORTA",
    q: "CREATE INDEX IX_Test ON dbo.Urunler (KategoriID, BirimFiyat); bileşik indeksi tanımlıyken WHERE BirimFiyat > 5000 sorgusu neden Index Seek yapamaz?",
    a: "<strong>En Sol Kolon Kuralı (Left-Most Prefix Rule):</strong> B-Tree sıralaması önce <code>KategoriID</code>'ye, aynı kategori içinde ise <code>BirimFiyat</code>'a göre dizilir. İlk kolon (<code>KategoriID</code>) filtrede yer almadığı için motor ağaçta hedefe doğrudan atlayamaz ve tüm yaprak sayfaları baştan sona taramak (<code>Index Scan</code>) zorunda kalır."
  },
  {
    topicId: "trigger",
    code: "TRG - Soru 1",
    level: "KOLAY",
    q: "INSERT, UPDATE ve DELETE işlemleri çalıştığında INSERTED ve DELETED bellek tablolarının hangisi dolu, hangisi boş olur?",
    a: "• <strong>INSERT:</strong> <code>INSERTED</code> dolu (yeni satırlar), <code>DELETED</code> boş.<br>• <strong>DELETE:</strong> <code>INSERTED</code> boş, <code>DELETED</code> dolu (silinen satırlar).<br>• <strong>UPDATE:</strong> Her ikisi de dolu (<code>DELETED</code> = eski değer, <code>INSERTED</code> = yeni değer). SQL Server'da ayrı bir <code>UPDATED</code> tablosu yoktur!"
  },
  {
    topicId: "trigger",
    code: "TRG - Soru 2",
    level: "KOLAY",
    q: "Çok tablolu (JOIN içeren) bir VIEW üzerine AFTER trigger mı yoksa INSTEAD OF trigger mı tanımlanabilir?",
    a: "Yalnızca <strong>INSTEAD OF</strong> trigger tanımlanabilir. SQL Server, View üzerinde <code>AFTER</code> trigger oluşturulmasına izin vermez."
  },
  {
    topicId: "transaction",
    code: "TRN - Soru 1",
    level: "KOLAY",
    q: "ACID kısaltmasındaki 4 ilkeyi birer cümleyle açıklayınız.",
    a: "• <strong>Atomicity:</strong> Tüm adımlar ya hep birlikte tamamlanır ya da hiçbiri yapılmamış gibi geri alınır.<br>• <strong>Consistency:</strong> İşlem öncesi ve sonrası tüm kısıtlar (PK/FK/CHECK) ve bakiye dengesi korunur.<br>• <strong>Isolation:</strong> Eşzamanlı işlemler birbirinin henüz onaylanmamış ara verisini göremez.<br>• <strong>Durability:</strong> <code>COMMIT</code> sonrası elektrik kesilse bile (<code>.ldf</code> Transaction Log ile) veri kalıcıdır."
  },
  {
    topicId: "transaction",
    code: "TRN - Soru 2",
    level: "KOLAY",
    q: "CATCH bloğunda doğrudan ROLLBACK TRANSACTION; yazmak yerine neden IF XACT_STATE() <> 0 kontrolü yapılır?",
    a: "Eğer açık bir transaction yoksa (<code>XACT_STATE() = 0</code>), <code>ROLLBACK</code> komutunu çağırmak SQL Server'da kendi başına <strong>Error 3903</strong> hatası üretir. <code>XACT_STATE() <> 0</code> kontrolü yalnızca aktif (<code>1</code>) veya askıda kalmış (<code>-1</code>) bir işlem varken geri alma yapılmasını güvence altına alır."
  },
  {
    topicId: "transaction",
    code: "TRN - Soru 3",
    level: "ORTA",
    q: "Dirty Read (Kirli Okuma) nedir ve hangi izolasyon seviyesi / ipucu bu anomaliye izin verir? Finansal ekranlarda neden tehlikelidir?",
    a: "<strong>Dirty Read</strong>, başka bir işlemin henüz <code>COMMIT</code> etmediği (geri alma ihtimali olan) geçici veriyi okumaktır. <code>READ UNCOMMITTED</code> (<code>WITH (NOLOCK)</code>) kilitleri yok saydığı için bu anomaliye izin verir. Diğer işlem <code>ROLLBACK</code> yaparsa gerçekte hiç var olmamış bakiye veya sipariş üzerinden yanlış rapor/fatura üretilir."
  },
  {
    topicId: "transaction",
    code: "TRN - Soru 4",
    level: "ORTA",
    q: "İç içe (Nested) 2 transaction başlatılıp içerideki COMMIT, en dıştaki ise ROLLBACK yapılırsa sonuçta @@TRANCOUNT kaç olur ve içeride yapılan ekleme kalıcı olur mu?",
    a: "En dıştaki <code>ROLLBACK</code> tüm işlem ağacını iptal eder; <code>@@TRANCOUNT = 0</code> olur ve içerideki <code>COMMIT</code> edilmiş ekleme dahi <strong>tamamen geri alınır</strong>. İçerideki COMMIT sadece sayacı 2'den 1'e düşürür, veriyi diske mühürlemez."
  }
];

window.SQL_CHECKLIST = [
  "Stored Procedure'lerde kendi yazdıklarımıza sp_ değil usp_ öneki verilir; sp_ önce master veritabanını arar.",
  "SET NOCOUNT ON; gereksiz 'X rows affected' paketlerini kapatarak ağ trafiğini ve ADO.NET maliyetini düşürür.",
  "OUTPUT parametresi hem CREATE PROCEDURE tanımında hem de EXEC çağrısında yazılmak zorundadır!",
  "Opsiyonel parametrelerde '= NULL' değil 'IS NULL' kullanılır: (@P IS NULL OR Kolon = @P).",
  "UDF içinde INSERT/UPDATE/DELETE, Transaction ve TRY...CATCH YASAKTIR (salt okunur).",
  "Scalar UDF çağırırken şema adı (dbo.fn_...) yazmak zorunludur; Inline TVF'de BEGIN...END bulunmaz.",
  "Büyük tablolarda Multi-Statement TVF yerine daima Inline TVF tercih edilir (Query Optimizer inline eder).",
  "Tablo başına en fazla 1 Clustered Index olabilir; yoksa tablo Heap olur ve Table Scan yapar.",
  "Covering Index: INCLUDE(...) ile istenen kolonlar yaprak seviyesine eklenip Key Lookup sıfırlanır.",
  "Bileşik indekste En Sol Kolon Kuralı geçerlidir; ilk kolon WHERE'de yoksa Index Seek yapılamaz.",
  "SARGable kuralı: WHERE YEAR(Tarih) = 2026 indeksi öldürür! Doğrusu: Tarih >= '2026-01-01' AND Tarih < '2027-01-01'.",
  "SQL Server'da UPDATED diye sanal tablo YOKTUR! UPDATE sırasında DELETED = eski değer, INSERTED = yeni değerdir.",
  "Çok tablolu VIEW üzerine sadece INSTEAD OF trigger tanımlanabilir (AFTER yasaktır).",
  "Trigger'lar satır başına değil komut (statement) başına çalışır -> daima JOIN + GROUP BY ile Set-Based yazılır.",
  "XACT_STATE(): 1 = Commit edilebilir, -1 = Ölümcül hata (sadece ROLLBACK), 0 = Açık transaction yok (ROLLBACK Error 3903 verir!).",
  "Nested Transaction'da içerideki COMMIT sayacı 1 azaltır; en dıştaki ROLLBACK her şeyi geri alır ve @@TRANCOUNT = 0 olur.",
  "WITH (NOLOCK) / READ UNCOMMITTED Dirty Read riski taşır; para transferinde WITH (UPDLOCK, ROWLOCK) ve artan ID sırasıyla kilitleme Deadlock (Hata 1205) ve Race Condition'ı önler."
];

window.SQL_TOPICS = [
  {
    id: "exam-lab",
    num: "🎯",
    title: "Sınav Simülatörü (Boşluk Doldurma)",
    short: "16 gerçek kod bloğu · Yazarak & Kelime Bankası",
    kicker: "Sınav Formatı Pratiği",
    subtitle: "Hocanın verdiği tüm T-SQL kod blokları sınavdaki gibi boşluklu hale getirildi. İster klavyeyle yazarak (Sınav Modu), ister kelime bankasından tıklayarak çöz!",
    keywords: "sınav boşluk doldurma pratik simülatör kod bloğu hepsi",
    isExamLab: true
  },
  {
    id: "schema",
    num: "0",
    title: "FinalTekrarDB & WHILE Yığın Veri",
    short: "6 Tablo, PK/FK/CHECK ve 30.000 Satır",
    kicker: "Bölüm 0 · Laboratuvar Ortamı",
    subtitle: "Tüm sınav sorularının üzerinde çalıştığı 6 tablolu FinalTekrarDB şeması, kısıtlar ve WHILE döngüsüyle tek transaction içinde 30.000 satır üretim mantığı.",
    keywords: "FinalTekrarDB Kategoriler Urunler Musteriler Siparisler SiparisDetay UrunFiyatLog PRIMARY KEY FOREIGN KEY CHECK UNIQUE DEFAULT WHILE SCOPE_IDENTITY DATEADD",
    summary: [
      "<strong>6 İlişkisel Tablo:</strong> <code>Kategoriler</code>, <code>Urunler</code>, <code>Musteriler</code>, <code>Siparisler</code>, <code>SiparisDetay</code> ve Audit amaçlı <code>UrunFiyatLog</code>.",
      "<strong>Veri Bütünlüğü Kısıtları:</strong> <code>PRIMARY KEY IDENTITY(1,1)</code>, <code>FOREIGN KEY ... REFERENCES</code>, <code>UNIQUE</code> (Eposta, KategoriAdi), <code>CHECK</code> (BirimFiyat > 0, Bakiye >= 0), <code>DEFAULT</code>.",
      "<strong>WHILE + Transaction Performansı:</strong> 10.000 sipariş + 20.000 detay satırını tek <code>BEGIN TRANSACTION ... COMMIT TRANSACTION</code> içine almak her satırda ayrı disk commit maliyetini yok eder.",
      "<strong>SCOPE_IDENTITY():</strong> Az önce <code>Siparisler</code> tablosuna eklenen <code>SiparisID</code> değerini alıp <code>SiparisDetay</code> satırlarına bağlamak için kullanılır."
    ],
    traps: [
      {
        type: "info",
        title: "Neden @UrunID1 / @Fiyat1 ayrı seçilip SiparisDetay'a yazılıyor?",
        text: "Ürün fiyatı gelecekte değişse bile geçmiş siparişlerin tutarı bozulmasın diye sipariş anındaki BirimFiyat, SiparisDetay tablosuna kopyalanır."
      }
    ],
    videos: [
      {
        title: "SQL Server Tablo Oluşturma, PK/FK/CHECK Kısıtları",
        channel: "YouTube Türkçe Dersler",
        url: "https://www.youtube.com/results?search_query=SQL+Server+CREATE+TABLE+PRIMARY+KEY+FOREIGN+KEY+CHECK+CONSTRAINT+T%C3%BCrk%C3%A7e"
      },
      {
        title: "T-SQL WHILE Döngüsü ve SCOPE_IDENTITY() Kullanımı",
        channel: "Gençay Yıldız / T-SQL Serisi",
        url: "https://www.youtube.com/results?search_query=T-SQL+WHILE+d%C3%B6ng%C3%BCs%C3%BC+SCOPE_IDENTITY+T%C3%BCrk%C3%A7e"
      }
    ],
    showSchema: true
  },
  {
    id: "sp",
    num: "1",
    title: "Stored Procedure (Saklı Yordamlar)",
    short: "usp_, NOCOUNT, Opsiyonel, OUTPUT, TRY..CATCH",
    kicker: "Bölüm 1 · Stored Procedure",
    subtitle: "Önceden derlenen (Execution Plan önbellekli), SQL Injection'a karşı korumalı ve iş mantığını veritabanında merkezileştiren saklı yordamlar.",
    keywords: "Stored Procedure saklı yordam usp_ sp_ SET NOCOUNT ON OUTPUT EXEC CREATE OR ALTER TRY CATCH THROW NULLIF LTRIM RTRIM EXISTS SCOPE_IDENTITY",
    summary: [
      "<strong>Avantajları:</strong> Execution Plan önbelleğe alınır, ağ trafiğini azaltır, parametreli yapı sayesinde SQL Injection'ı önler ve iş mantığını merkezileştirir.",
      "<strong>sp_ vs usp_:</strong> <code>sp_</code> önekli prosedürler sistem prosedürleridir (<code>sp_helpindex</code>). Kendi prosedürlerimizde <code>usp_</code> kullanılır; aksi halde SQL Server önce <code>master</code> veritabanına bakar.",
      "<strong>Parametre Türleri:</strong> Giriş (Input), varsayılan değerli opsiyonel (<code>@MinFiyat DECIMAL(10,2) = NULL</code>) ve çıkış (<code>OUTPUT</code>).",
      "<strong>Hata Yönetimi:</strong> <code>BEGIN TRY ... END TRY BEGIN CATCH ... END CATCH</code> içinde <code>THROW 50101, N'Mesaj', 1;</code> ile özel hata fırlatılır."
    ],
    comparisons: [
      {
        title: "sp_ Öneki (Sistem)",
        badge: "Kullanma!",
        variant: "alt",
        items: [
          "SQL Server sistem prosedürlerine aittir (ör. sp_helpindex).",
          "Çağrıldığında önce master veritabanında aranır.",
          "Ekstra arama maliyeti ve isim çakışması riski üretir."
        ]
      },
      {
        title: "usp_ Öneki (Kullanıcı)",
        badge: "Önerilen",
        variant: "green",
        items: [
          "Doğrudan aktif veritabanında aranır.",
          "Anlaşılır isimlendirme: dbo.usp_UrunAra, dbo.usp_MusteriOzet.",
          "SET NOCOUNT ON; ile 'X rows affected' trafiği kapatılır."
        ]
      }
    ],
    traps: [
      {
        type: "warning",
        title: "Sınav Tuzağı 1: OUTPUT Çağrıda Unutulur!",
        text: "OUTPUT sadece CREATE PROCEDURE içinde değil, EXEC dbo.usp_MusteriOzet @MusteriID = 1, @SiparisSayisi = @Adet OUTPUT şeklinde çağırırken de yazılmak zorundadır."
      },
      {
        type: "danger",
        title: "Sınav Tuzağı 2: @Param = NULL Yazılmaz!",
        text: "Opsiyonel parametre kontrolünde 'WHERE @KategoriID = NULL' daima FALSE döner. Mutlaka 'WHERE (@KategoriID IS NULL OR u.KategoriID = @KategoriID)' yazılmalıdır."
      }
    ],
    videos: [
      {
        title: "Stored Procedure, Parametreler ve OUTPUT Kullanımı",
        channel: "Gençay Yıldız / Murat Yücedağ",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Stored+Procedure+OUTPUT+parametresi+T%C3%BCrk%C3%A7e"
      },
      {
        title: "T-SQL TRY...CATCH ve THROW ile Hata Yönetimi",
        channel: "YouTube Türkçe Dersler",
        url: "https://www.youtube.com/results?search_query=T-SQL+TRY+CATCH+THROW+kullan%C4%B1m%C4%B1+T%C3%BCrk%C3%A7e"
      }
    ]
  },
  {
    id: "udf",
    num: "2",
    title: "User-Defined Functions (UDF)",
    short: "Scalar, Inline TVF, Multi-Statement TVF",
    kicker: "Bölüm 2 · Kullanıcı Tanımlı Fonksiyonlar",
    subtitle: "SELECT, WHERE ve JOIN içinde doğrudan kullanılabilen, yan etkisiz (salt okunur) kullanıcı tanımlı fonksiyonlar.",
    keywords: "UDF User-Defined Function Scalar Inline TVF Multi-Statement TVF RETURNS TABLE RETURN dbo. fn_KdvliFiyat fn_KategoriUrunleri fn_MusteriSegmentRaporu DML TRY CATCH",
    summary: [
      "<strong>Salt Okunur (Yan Etkisiz):</strong> UDF içinde <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, <code>Transaction</code> ve <code>TRY...CATCH</code> kullanılamaz.",
      "<strong>Scalar UDF:</strong> Tek bir değer döndürür (<code>RETURNS DECIMAL(12,2)</code>). Çağırırken <code>dbo.</code> şema adı zorunludur.",
      "<strong>Inline TVF (ITVF):</strong> Parametreli View gibidir. <code>RETURNS TABLE AS RETURN (SELECT ...)</code> — <code>BEGIN...END</code> yoktur! Query Optimizer ana sorguyla birleştirip indeks kullanabilir.",
      "<strong>Multi-Statement TVF:</strong> <code>RETURNS @Rapor TABLE (...) AS BEGIN INSERT INTO @Rapor ... RETURN; END</code>. Tablo değişkeni istatistiği olmadığı için büyük tablolarda yavaştır."
    ],
    compareTable: {
      headers: ["Özellik", "Stored Procedure", "User-Defined Function (UDF)"],
      rows: [
        ["SELECT içinde kullanım", "Hayır (EXEC ile çağrılır)", "Evet (SELECT, WHERE, JOIN içinde)"],
        ["Veri değiştirme (DML)", "INSERT / UPDATE / DELETE yapabilir", "Tablo verisini değiştiremez (Salt okunur)"],
        ["TRY...CATCH / Transaction", "Kullanılabilir", "Kullanılamaz"],
        ["Türleri", "User / System Procedure", "Scalar (Tek değer), Inline TVF, Multi-Statement TVF"]
      ]
    },
    traps: [
      {
        type: "warning",
        title: "RETURNS vs RETURN Farkı",
        text: "Fonksiyon başlığında tip bildirirken 'RETURNS' (S var), gövde içinde değer döndürürken 'RETURN' (S yok) yazılır. Inline TVF'de BEGIN...END bloğu kesinlikle yazılmaz!"
      }
    ],
    videos: [
      {
        title: "Scalar & Inline Table-Valued Function (ITVF)",
        channel: "Gençay Yıldız / SQL Server Eğitimleri",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Scalar+Inline+Table+Valued+Function+T%C3%BCrk%C3%A7e"
      },
      {
        title: "Multi-Statement Table-Valued Function Örnekleri",
        channel: "YouTube Türkçe Dersler",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Multi+Statement+Table+Valued+Function+T%C3%BCrk%C3%A7e"
      }
    ]
  },
  {
    id: "index",
    num: "3",
    title: "Index Mimarisi & SARGable",
    short: "Clustered, Covering, Composite, Filtered",
    kicker: "Bölüm 3 · Performans & İndeksler",
    subtitle: "10.000+ satırlı tablolarda Table Scan ve Key Lookup maliyetini sıfırlayan B-Tree indeks mimarisi ve SARGable sorgu kuralları.",
    keywords: "Index Clustered Non-Clustered Heap Table Scan Index Seek Index Scan Key Lookup Covering INCLUDE Composite En Sol Kolon Left-Most Prefix SARGable Filtered logical reads STATISTICS IO",
    summary: [
      "<strong>Clustered Index:</strong> Veriyi diskte fiziksel olarak sıralar. Tablo başına en fazla <strong>1 adet</strong> olabilir (PK otomatik kurar). Yoksa tablo <strong>Heap</strong> olur (<code>Table Scan</code>).",
      "<strong>Non-Clustered Index:</strong> Ayrı bir B-Tree fihristidir (yaprakta anahtar + Row Locator tutar). Sorgunun istediği kolonlar indekste yoksa <strong>Key Lookup</strong> (Random I/O) oluşur.",
      "<strong>Covering Index:</strong> <code>INCLUDE (Kolon1, Kolon2)</code> ile ekstra kolonlar yaprak seviyesine eklenip Key Lookup sıfırlanır.",
      "<strong>Gözlem Araçları:</strong> <code>Actual Execution Plan (Ctrl + M)</code> ve <code>SET STATISTICS IO ON;</code>. <code>logical reads</code> = RAM'den okunan 8 KB sayfa sayısıdır."
    ],
    comparisons: [
      {
        title: "Non-SARGable (YANLIŞ -> Scan)",
        badge: "İndeksi Öldürür",
        variant: "alt",
        items: [
          "WHERE YEAR(SiparisTarihi) = 2026",
          "Kolon fonksiyon içine alındığı için B-Tree'de doğrudan arama yapılamaz.",
          "Sonuç: Index Scan / Table Scan (yüksek logical reads)."
        ]
      },
      {
        title: "SARGable (DOĞRU -> Seek)",
        badge: "Hızlı",
        variant: "green",
        items: [
          "WHERE SiparisTarihi >= '2026-01-01' AND SiparisTarihi < '2027-01-01'",
          "Kolon çıplak bırakıldığı için B-Tree üzerinde doğrudan hedefe atlanır.",
          "Sonuç: Index Seek (tek haneli logical reads)."
        ]
      }
    ],
    traps: [
      {
        type: "danger",
        title: "En Sol Kolon Kuralı (Left-Most Prefix Rule)",
        text: "(KategoriID, BirimFiyat) bileşik indeksi varken WHERE BirimFiyat > 5000 sorgusu Index Seek YAPAMAZ! İlk kolon (KategoriID) filtrede olmadığı için Index Scan yapmak zorunda kalır."
      }
    ],
    videos: [
      {
        title: "Clustered vs Non-Clustered & Covering Index (INCLUDE)",
        channel: "Ömer Çolakoğlu / SQL Performans",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Clustered+Non-Clustered+Covering+Index+INCLUDE+T%C3%BCrk%C3%A7e"
      },
      {
        title: "SARGable Sorgular, Execution Plan & Filtered Index",
        channel: "YouTube Türkçe Dersler",
        url: "https://www.youtube.com/results?search_query=SQL+Server+SARGable+Filtered+Index+T%C3%BCrk%C3%A7e"
      }
    ],
    playground: "index-analyzer"
  },
  {
    id: "trigger",
    num: "4",
    title: "DML Tetikleyicileri (Triggers)",
    short: "INSERTED, DELETED, AFTER, INSTEAD OF, Set-Based",
    kicker: "Bölüm 4 · DML Triggers",
    subtitle: "Tablo veya View üzerinde INSERT, UPDATE, DELETE gerçekleştiğinde otomatik tetiklenen denetim, Soft-Delete ve stok kontrol mekanizmaları.",
    keywords: "Trigger tetikleyici AFTER INSTEAD OF INSERTED DELETED UPDATED Audit Log SUSER_SNAME Soft-Delete Set-Based GROUP BY CTE @@ROWCOUNT ROLLBACK VIEW",
    summary: [
      "<strong>Sanal Bellek Tabloları:</strong> <code>INSERTED</code> (eklenen veya UPDATE sonrası yeni satırlar) ve <code>DELETED</code> (silinen veya UPDATE öncesi eski satırlar). <code>UPDATED</code> tablosu YOKTUR!",
      "<strong>AFTER vs. INSTEAD OF:</strong> <code>AFTER</code> işlem bittikten sonra çalışır (gerekirse <code>ROLLBACK</code> yapar). <code>INSTEAD OF</code> asıl komutu baypas edip yerine çalışır (Soft-Delete & çok tablolu VIEW).",
      "<strong>Altın Kural (Set-Based):</strong> Trigger'lar satır başına değil <strong>komut (Statement)</strong> başına 1 kez çalışır! Bu yüzden tek değişkene atama yapmak yerine daima <code>JOIN</code> ve çoklu satışta <code>GROUP BY</code> kullanılır."
    ],
    comparisons: [
      {
        title: "AFTER Trigger",
        badge: "İşlem Sonrası",
        variant: "green",
        items: [
          "DML işlemi tamamlandıktan sonra çalışır.",
          "Kural ihlalinde ROLLBACK TRANSACTION ile geri alabilir.",
          "Audit Log (fiyat geçmişi) ve stok düşme için idealdir.",
          "VIEW üzerine tanımlanamaz!"
        ]
      },
      {
        title: "INSTEAD OF Trigger",
        badge: "Yerine Çalışır",
        variant: "alt",
        items: [
          "Asıl DML komutunu iptal edip kendi kodunu çalıştırır.",
          "Soft-Delete (DELETE yerine AktifMi = 0) için idealdir.",
          "Çok tablolu (JOIN içeren) VIEW'larda tek geçerli trigger türüdür."
        ]
      }
    ],
    traps: [
      {
        type: "danger",
        title: "Sınav Tuzağı: Tek Satır Varsayımı!",
        text: "Trigger içinde 'SELECT @UrunID = UrunID FROM INSERTED' yazmak toplu INSERT'te sadece 1 satırı işler, diğerlerini bozar. Daima JOIN ve aynı üründen birden fazla satır gelebileceği için GROUP BY (CTE) kullan!"
      }
    ],
    videos: [
      {
        title: "AFTER & INSTEAD OF Trigger + INSERTED / DELETED",
        channel: "Gençay Yıldız / Murat Yücedağ",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Trigger+AFTER+INSTEAD+OF+INSERTED+DELETED+T%C3%BCrk%C3%A7e"
      },
      {
        title: "T-SQL Audit Log ve Soft-Delete Trigger Örnekleri",
        channel: "YouTube Türkçe Dersler",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Trigger+Audit+Log+Soft+Delete+T%C3%BCrk%C3%A7e"
      }
    ],
    playground: "trigger-sim"
  },
  {
    id: "transaction",
    num: "5",
    title: "Transaction, ACID & Deadlock",
    short: "ACID, XACT_STATE, UPDLOCK, NOLOCK, @@TRANCOUNT",
    kicker: "Bölüm 5 · Eşzamanlılık ve Bütünlük",
    subtitle: "Finansal ve kritik işlemlerde ya-hep-ya-hiç garantisi, kilitleme stratejileri, Dirty Read tehlikesi ve Deadlock (Hata 1205) önleme.",
    keywords: "Transaction ACID Atomicity Consistency Isolation Durability .ldf WAL XACT_STATE XACT_ABORT Error 3903 Dirty Read READ UNCOMMITTED NOLOCK UPDLOCK ROWLOCK Nested @@TRANCOUNT Deadlock 1205",
    summary: [
      "<strong>ACID:</strong> <strong>A</strong>tomicity (ya hep ya hiç), <strong>C</strong>onsistency (kısıt & bakiye dengesi), <strong>I</strong>solation (yalıtım), <strong>D</strong>urability (<code>.ldf</code> WAL ile elektrik kesilse de kalıcılık).",
      "<strong>XACT_STATE():</strong> <code>1</code> = Commit edilebilir aktif işlem, <code>-1</code> = Ölümcül hata (yalnızca ROLLBACK), <code>0</code> = Açık transaction yok.",
      "<strong>Kilitler & İzolasyon:</strong> Shared (S) okuma kilidi, Exclusive (X) yazma kilidi. <code>WITH (UPDLOCK, ROWLOCK)</code> Race Condition'ı önler; <code>WITH (NOLOCK)</code> / <code>READ UNCOMMITTED</code> <strong>Dirty Read</strong> riski taşır.",
      "<strong>Deadlock (Hata 1205) Çözümü:</strong> İki oturumun ters sırayla kilitlemesini (1→2 ve 2→1) önlemek için satırları daima <strong>artan ID sırasıyla</strong> kilitle!"
    ],
    traps: [
      {
        type: "danger",
        title: "CATCH İçinde Error 3903 Tuzağı!",
        text: "Açık transaction yokken (XACT_STATE() = 0) doğrudan ROLLBACK TRANSACTION; yazmak Error 3903 üretir. Her zaman 'IF XACT_STATE() <> 0 ROLLBACK TRANSACTION;' yaz!"
      },
      {
        type: "warning",
        title: "Nested Transaction Gerçeği",
        text: "İç içe 2 transaction'da içerideki COMMIT veriyi diske mühürlemez; sadece @@TRANCOUNT sayacını 2'den 1'e indirir. En dıştaki ROLLBACK içerideki COMMIT edilmiş işi bile iptal eder ve @@TRANCOUNT = 0 olur."
      }
    ],
    videos: [
      {
        title: "Transaction, ACID, COMMIT/ROLLBACK ve @@TRANCOUNT",
        channel: "Gençay Yıldız / Ömer Çolakoğlu",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Transaction+ACID+Commit+Rollback+T%C3%BCrk%C3%A7e"
      },
      {
        title: "Isolation Levels, Dirty Read (NOLOCK) ve Deadlock",
        channel: "YouTube Türkçe Dersler",
        url: "https://www.youtube.com/results?search_query=SQL+Server+Isolation+Level+Dirty+Read+Deadlock+T%C3%BCrk%C3%A7e"
      }
    ],
    playground: "tx-sim"
  },
  {
    id: "checklist",
    num: "⚡",
    title: "Hızlı Sınav Kontrol Listesi",
    short: "5 dakikalık son tekrar & tüm sözel sorular",
    kicker: "Son Tekrar · Cheat Sheet",
    subtitle: "Sınava girmeden 5 dakika önce tüm kritik kuralları işaretle ve hocanın verdiği 12 sözel sorunun cevabını hızlıca test et.",
    keywords: "kontrol listesi özet cheat sheet tekrar sözel sorular flashcard",
    isChecklist: true
  }
];
