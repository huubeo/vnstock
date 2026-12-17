import { MacroSectorBrief } from "@/types/market";

export interface SectorMeta {
  id: string;
  name: string;
  column: 0 | 1 | 2;
}

export interface StockSeed {
  symbol: string;
  name: string;
  exchange: "HOSE" | "HNX" | "UPCOM";
  sectorId: string;
  basePrice: number; // thousand VND
  avgVol10d: number;
  pe: number | null;
  pb: number | null;
  roe: number | null;
  stage2?: boolean;
  sepaScore?: number;
}

export const SECTORS: SectorMeta[] = [
  // Column 0
  { id: "ban-le", name: "Bán lẻ", column: 0 },
  { id: "khac", name: "Khác", column: 0 },
  { id: "cang-van-tai", name: "Cảng & Vận tải", column: 0 },
  { id: "hoa-chat", name: "Hóa chất & Phân bón", column: 0 },
  { id: "thuc-pham", name: "Thực phẩm & Nông nghiệp", column: 0 },
  // Column 1
  { id: "ngan-hang", name: "Ngân hàng", column: 1 },
  { id: "dau-khi", name: "Dầu khí & Năng lượng", column: 1 },
  { id: "cao-su", name: "Cao su", column: 1 },
  { id: "chung-khoan", name: "Chứng khoán", column: 1 },
  { id: "det-may", name: "Dệt may", column: 1 },
  // Column 2
  { id: "hang-khong", name: "Hàng không", column: 2 },
  { id: "bat-dong-san", name: "Bất động sản & Xây dựng", column: 2 },
  { id: "thep-vlxd", name: "Thép & Vật liệu XD", column: 2 },
  { id: "cong-nghe", name: "Công nghệ & Viễn thông", column: 2 },
  { id: "bao-hiem", name: "Bảo hiểm", column: 2 },
];

export const SECTOR_MAP = new Map(SECTORS.map((s) => [s.id, s]));

export const VN_STOCK_UNIVERSE: StockSeed[] = [
  // Bán lẻ
  { symbol: "PNJ", name: "Vàng bạc Đá quý Phú Nhuận", exchange: "HOSE", sectorId: "ban-le", basePrice: 98.4, avgVol10d: 1450000, pe: 16.4, pb: 3.1, roe: 20.4, stage2: true, sepaScore: 88 },
  { symbol: "MWG", name: "Đầu tư Thế Giới Di Động", exchange: "HOSE", sectorId: "ban-le", basePrice: 68.5, avgVol10d: 8900000, pe: 24.8, pb: 3.6, roe: 14.5, stage2: true, sepaScore: 84 },
  { symbol: "FRT", name: "Bán lẻ Kỹ thuật số FPT", exchange: "HOSE", sectorId: "ban-le", basePrice: 178.2, avgVol10d: 720000, pe: 42.1, pb: 11.2, roe: 18.2, stage2: true, sepaScore: 86 },
  { symbol: "DGW", name: "Thế Giới Số Digiworld", exchange: "HOSE", sectorId: "ban-le", basePrice: 44.6, avgVol10d: 1850000, pe: 21.5, pb: 3.2, roe: 15.1, stage2: false, sepaScore: 68 },
  { symbol: "PET", name: "Dịch vụ Tổng hợp Dầu khí", exchange: "HOSE", sectorId: "ban-le", basePrice: 27.3, avgVol10d: 1120000, pe: 18.9, pb: 1.4, roe: 8.6, stage2: true, sepaScore: 76 },
  { symbol: "MSN", name: "Tập đoàn Masan", exchange: "HOSE", sectorId: "ban-le", basePrice: 74.8, avgVol10d: 4800000, pe: 48.2, pb: 3.5, roe: 7.4, stage2: false, sepaScore: 64 },
  { symbol: "VRE", name: "Vincom Retail", exchange: "HOSE", sectorId: "ban-le", basePrice: 19.6, avgVol10d: 9200000, pe: 10.4, pb: 1.1, roe: 11.2, stage2: false, sepaScore: 55 },

  // Khác
  { symbol: "VVS", name: "Đầu tư Phát triển Máy Việt Nam", exchange: "UPCOM", sectorId: "khac", basePrice: 28.4, avgVol10d: 320000, pe: 14.2, pb: 1.8, roe: 13.5, stage2: true, sepaScore: 89 },
  { symbol: "GEX", name: "Tập đoàn GELEX", exchange: "HOSE", sectorId: "khac", basePrice: 22.8, avgVol10d: 14500000, pe: 15.8, pb: 1.5, roe: 10.4, stage2: true, sepaScore: 80 },
  { symbol: "REE", name: "Cơ Điện Lạnh REE", exchange: "HOSE", sectorId: "khac", basePrice: 66.2, avgVol10d: 890000, pe: 14.6, pb: 1.7, roe: 12.6, stage2: true, sepaScore: 79 },
  { symbol: "MSR", name: "Masan High-Tech Materials", exchange: "UPCOM", sectorId: "khac", basePrice: 15.6, avgVol10d: 1650000, pe: null, pb: 1.3, roe: -4.2, stage2: true, sepaScore: 74 },
  { symbol: "TLG", name: "Tập đoàn Thiên Long", exchange: "HOSE", sectorId: "khac", basePrice: 58.9, avgVol10d: 260000, pe: 11.8, pb: 2.1, roe: 18.8, stage2: true, sepaScore: 81 },
  { symbol: "HHS", name: "Đầu tư Dịch vụ Hoàng Huy", exchange: "HOSE", sectorId: "khac", basePrice: 10.4, avgVol10d: 3600000, pe: 8.9, pb: 0.8, roe: 9.4, stage2: false, sepaScore: 63 },
  { symbol: "OGC", name: "Tập đoàn Đại Dương", exchange: "HOSE", sectorId: "khac", basePrice: 5.8, avgVol10d: 1450000, pe: 19.4, pb: 1.2, roe: 6.1, stage2: false, sepaScore: 61 },
  { symbol: "EVG", name: "Tập đoàn Everland", exchange: "HOSE", sectorId: "khac", basePrice: 6.7, avgVol10d: 2100000, pe: 28.4, pb: 0.6, roe: 2.3, stage2: false, sepaScore: 58 },
  { symbol: "MST", name: "Đầu tư MST", exchange: "HNX", sectorId: "khac", basePrice: 7.9, avgVol10d: 2450000, pe: 16.1, pb: 0.8, roe: 5.4, stage2: true, sepaScore: 75 },
  { symbol: "DST", name: "Đầu tư Sao Thăng Long", exchange: "HNX", sectorId: "khac", basePrice: 4.1, avgVol10d: 980000, pe: 14.5, pb: 0.5, roe: 3.9, stage2: false, sepaScore: 60 },
  { symbol: "JVC", name: "Thiết bị Y tế Việt Nhật", exchange: "HOSE", sectorId: "khac", basePrice: 4.6, avgVol10d: 1120000, pe: 17.3, pb: 0.9, roe: 5.2, stage2: false, sepaScore: 59 },
  { symbol: "BIG", name: "Big Invest Group", exchange: "UPCOM", sectorId: "khac", basePrice: 6.4, avgVol10d: 540000, pe: 22.0, pb: 0.7, roe: 3.2, stage2: false, sepaScore: 57 },

  // Cảng & Vận tải
  { symbol: "HAH", name: "Vận tải & Xếp dỡ Hải An", exchange: "HOSE", sectorId: "cang-van-tai", basePrice: 48.2, avgVol10d: 3450000, pe: 11.4, pb: 2.0, roe: 17.8, stage2: true, sepaScore: 89 },
  { symbol: "GMD", name: "Gemadept", exchange: "HOSE", sectorId: "cang-van-tai", basePrice: 76.5, avgVol10d: 1850000, pe: 14.2, pb: 2.4, roe: 17.1, stage2: true, sepaScore: 84 },
  { symbol: "VTP", name: "Bưu chính Viettel", exchange: "HOSE", sectorId: "cang-van-tai", basePrice: 112.4, avgVol10d: 1240000, pe: 34.5, pb: 8.6, roe: 25.4, stage2: true, sepaScore: 91 },
  { symbol: "VSC", name: "Container Việt Nam", exchange: "HOSE", sectorId: "cang-van-tai", basePrice: 18.9, avgVol10d: 4650000, pe: 16.5, pb: 1.3, roe: 8.4, stage2: false, sepaScore: 69 },
  { symbol: "PVP", name: "Vận tải Dầu khí Thái Bình Dương", exchange: "HOSE", sectorId: "cang-van-tai", basePrice: 15.8, avgVol10d: 1180000, pe: 8.7, pb: 1.0, roe: 12.2, stage2: true, sepaScore: 77 },
  { symbol: "PHP", name: "Cảng Hải Phòng", exchange: "HNX", sectorId: "cang-van-tai", basePrice: 31.4, avgVol10d: 420000, pe: 13.8, pb: 1.8, roe: 13.1, stage2: true, sepaScore: 76 },
  { symbol: "DXP", name: "Cảng Đoạn Xá", exchange: "HNX", sectorId: "cang-van-tai", basePrice: 12.6, avgVol10d: 580000, pe: 12.4, pb: 1.1, roe: 9.2, stage2: false, sepaScore: 67 },
  { symbol: "VOS", name: "Vận tải Biển Việt Nam", exchange: "HOSE", sectorId: "cang-van-tai", basePrice: 17.2, avgVol10d: 4120000, pe: 9.8, pb: 1.4, roe: 14.8, stage2: false, sepaScore: 71 },

  // Hóa chất & Phân bón
  { symbol: "DGC", name: "Tập đoàn Hóa chất Đức Giang", exchange: "HOSE", sectorId: "hoa-chat", basePrice: 114.6, avgVol10d: 2650000, pe: 14.1, pb: 3.4, roe: 25.8, stage2: true, sepaScore: 90 },
  { symbol: "CSV", name: "Hóa chất Cơ bản Miền Nam", exchange: "HOSE", sectorId: "hoa-chat", basePrice: 39.8, avgVol10d: 1420000, pe: 16.2, pb: 2.9, roe: 18.4, stage2: true, sepaScore: 84 },
  { symbol: "LAS", name: "Supe Phốt phát & Hóa chất Lâm Thao", exchange: "HNX", sectorId: "hoa-chat", basePrice: 23.4, avgVol10d: 1960000, pe: 12.6, pb: 1.8, roe: 14.5, stage2: true, sepaScore: 81 },
  { symbol: "DPM", name: "Phân bón & Hóa chất Dầu khí", exchange: "HOSE", sectorId: "hoa-chat", basePrice: 36.2, avgVol10d: 3120000, pe: 19.4, pb: 1.2, roe: 6.8, stage2: false, sepaScore: 68 },
  { symbol: "DCM", name: "Phân bón Dầu khí Cà Mau", exchange: "HOSE", sectorId: "hoa-chat", basePrice: 37.9, avgVol10d: 3850000, pe: 14.8, pb: 1.9, roe: 13.4, stage2: true, sepaScore: 78 },
  { symbol: "DDV", name: "DAP - VINACHEM", exchange: "UPCOM", sectorId: "hoa-chat", basePrice: 18.5, avgVol10d: 2240000, pe: 15.2, pb: 1.6, roe: 10.8, stage2: true, sepaScore: 77 },
  { symbol: "BFC", name: "Phân bón Bình Điền", exchange: "HOSE", sectorId: "hoa-chat", basePrice: 41.2, avgVol10d: 640000, pe: 7.9, pb: 1.7, roe: 22.1, stage2: true, sepaScore: 85 },

  // Thực phẩm & Nông nghiệp
  { symbol: "VNM", name: "Sữa Việt Nam Vinamilk", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 66.8, avgVol10d: 3650000, pe: 15.2, pb: 4.1, roe: 27.6, stage2: false, sepaScore: 66 },
  { symbol: "SAB", name: "Bia - Rượu - Nước giải khát Sài Gòn", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 57.4, avgVol10d: 1120000, pe: 17.1, pb: 2.9, roe: 17.5, stage2: false, sepaScore: 62 },
  { symbol: "MCH", name: "Hàng Tiêu dùng Masan", exchange: "UPCOM", sectorId: "thuc-pham", basePrice: 214.0, avgVol10d: 240000, pe: 20.4, pb: 6.8, roe: 34.2, stage2: true, sepaScore: 87 },
  { symbol: "DBC", name: "Tập đoàn Dabaco Việt Nam", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 29.4, avgVol10d: 9450000, pe: 14.5, pb: 1.6, roe: 11.4, stage2: true, sepaScore: 82 },
  { symbol: "ANV", name: "Nam Việt", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 34.6, avgVol10d: 2150000, pe: 26.8, pb: 1.5, roe: 6.2, stage2: true, sepaScore: 76 },
  { symbol: "VHC", name: "Vĩnh Hoàn", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 73.8, avgVol10d: 1180000, pe: 16.2, pb: 1.9, roe: 12.1, stage2: true, sepaScore: 79 },
  { symbol: "PAN", name: "Tập đoàn PAN", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 25.1, avgVol10d: 2680000, pe: 11.2, pb: 1.1, roe: 10.4, stage2: true, sepaScore: 78 },
  { symbol: "QNS", name: "Đường Quảng Ngãi", exchange: "UPCOM", sectorId: "thuc-pham", basePrice: 49.5, avgVol10d: 890000, pe: 7.4, pb: 1.9, roe: 26.8, stage2: true, sepaScore: 83 },
  { symbol: "HNG", name: "Nông nghiệp Quốc tế HAGL", exchange: "UPCOM", sectorId: "thuc-pham", basePrice: 5.3, avgVol10d: 4250000, pe: null, pb: 1.4, roe: -12.0, stage2: false, sepaScore: 54 },
  { symbol: "HSL", name: "Đầu tư Phát triển Thực phẩm Hồng Hà", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 7.2, avgVol10d: 1120000, pe: 12.8, pb: 0.7, roe: 5.6, stage2: false, sepaScore: 63 },
  { symbol: "HAG", name: "Hoàng Anh Gia Lai", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 12.4, avgVol10d: 11400000, pe: 8.6, pb: 1.5, roe: 18.2, stage2: true, sepaScore: 78 },
  { symbol: "BAF", name: "Nông nghiệp BAF Việt Nam", exchange: "HOSE", sectorId: "thuc-pham", basePrice: 26.8, avgVol10d: 3920000, pe: 18.4, pb: 2.3, roe: 12.9, stage2: true, sepaScore: 85 },

  // Ngân hàng
  { symbol: "VCB", name: "Ngân hàng TMCP Ngoại Thương VN", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 93.2, avgVol10d: 2150000, pe: 15.1, pb: 2.8, roe: 20.1, stage2: true, sepaScore: 81 },
  { symbol: "BID", name: "Ngân hàng TMCP Đầu tư & PT VN", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 48.6, avgVol10d: 2850000, pe: 12.4, pb: 2.1, roe: 18.4, stage2: true, sepaScore: 79 },
  { symbol: "CTG", name: "Ngân hàng TMCP Công Thương VN", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 37.8, avgVol10d: 8900000, pe: 9.8, pb: 1.5, roe: 16.8, stage2: true, sepaScore: 86 },
  { symbol: "TCB", name: "Ngân hàng TMCP Kỹ Thương VN", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 24.9, avgVol10d: 16800000, pe: 7.9, pb: 1.2, roe: 16.5, stage2: true, sepaScore: 87 },
  { symbol: "MBB", name: "Ngân hàng TMCP Quân Đội", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 25.4, avgVol10d: 18200000, pe: 6.4, pb: 1.3, roe: 22.4, stage2: true, sepaScore: 88 },
  { symbol: "ACB", name: "Ngân hàng TMCP Á Châu", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 25.8, avgVol10d: 9450000, pe: 6.8, pb: 1.4, roe: 22.8, stage2: true, sepaScore: 84 },
  { symbol: "VPB", name: "Ngân hàng TMCP Việt Nam Thịnh Vượng", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 19.4, avgVol10d: 22400000, pe: 10.6, pb: 1.1, roe: 10.9, stage2: false, sepaScore: 68 },
  { symbol: "STB", name: "Ngân hàng TMCP Sài Gòn Thương Tín", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 34.8, avgVol10d: 12600000, pe: 7.5, pb: 1.3, roe: 18.6, stage2: true, sepaScore: 85 },
  { symbol: "LPB", name: "Ngân hàng TMCP Lộc Phát VN", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 33.4, avgVol10d: 5120000, pe: 9.2, pb: 2.1, roe: 24.5, stage2: true, sepaScore: 92 },
  { symbol: "HDB", name: "Ngân hàng TMCP Phát triển TP.HCM", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 27.1, avgVol10d: 7850000, pe: 6.9, pb: 1.6, roe: 25.1, stage2: true, sepaScore: 86 },
  { symbol: "SHB", name: "Ngân hàng TMCP Sài Gòn - Hà Nội", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 10.8, avgVol10d: 24500000, pe: 4.9, pb: 0.7, roe: 15.8, stage2: false, sepaScore: 65 },
  { symbol: "EIB", name: "Ngân hàng TMCP Xuất Nhập Khẩu VN", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 19.6, avgVol10d: 11200000, pe: 11.4, pb: 1.4, roe: 12.6, stage2: true, sepaScore: 79 },
  { symbol: "SSB", name: "Ngân hàng TMCP Đông Nam Á", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 17.5, avgVol10d: 3400000, pe: 9.8, pb: 1.5, roe: 15.4, stage2: false, sepaScore: 67 },
  { symbol: "NVB", name: "Ngân hàng TMCP Quốc Dân", exchange: "HNX", sectorId: "ngan-hang", basePrice: 17.4, avgVol10d: 2580000, pe: 48.2, pb: 1.9, roe: 3.8, stage2: true, sepaScore: 90 },
  { symbol: "KLB", name: "Ngân hàng TMCP Kiên Long", exchange: "UPCOM", sectorId: "ngan-hang", basePrice: 13.8, avgVol10d: 860000, pe: 7.4, pb: 0.9, roe: 12.8, stage2: true, sepaScore: 76 },
  { symbol: "ABB", name: "Ngân hàng TMCP An Bình", exchange: "UPCOM", sectorId: "ngan-hang", basePrice: 8.4, avgVol10d: 2140000, pe: 14.3, pb: 0.7, roe: 5.4, stage2: false, sepaScore: 62 },
  { symbol: "TPB", name: "Ngân hàng TMCP Tiên Phong", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 17.2, avgVol10d: 10400000, pe: 7.8, pb: 1.2, roe: 16.1, stage2: true, sepaScore: 78 },
  { symbol: "VIB", name: "Ngân hàng TMCP Quốc Tế VN", exchange: "HOSE", sectorId: "ngan-hang", basePrice: 19.8, avgVol10d: 8650000, pe: 7.6, pb: 1.4, roe: 19.8, stage2: false, sepaScore: 70 },

  // Dầu khí & Năng lượng
  { symbol: "BSR", name: "Lọc Hóa dầu Bình Sơn", exchange: "HOSE", sectorId: "dau-khi", basePrice: 22.6, avgVol10d: 11200000, pe: 11.8, pb: 1.2, roe: 10.6, stage2: true, sepaScore: 81 },
  { symbol: "PVS", name: "Dịch vụ Kỹ thuật Dầu khí VN", exchange: "HNX", sectorId: "dau-khi", basePrice: 38.4, avgVol10d: 4850000, pe: 16.5, pb: 1.4, roe: 8.9, stage2: true, sepaScore: 82 },
  { symbol: "PVD", name: "Khoan & Dịch vụ Khoan Dầu khí", exchange: "HOSE", sectorId: "dau-khi", basePrice: 26.8, avgVol10d: 5420000, pe: 21.4, pb: 1.0, roe: 4.8, stage2: false, sepaScore: 69 },
  { symbol: "GAS", name: "Tổng Công ty Khí Việt Nam", exchange: "HOSE", sectorId: "dau-khi", basePrice: 71.5, avgVol10d: 1180000, pe: 14.9, pb: 2.6, roe: 17.8, stage2: false, sepaScore: 64 },
  { symbol: "PLX", name: "Tập đoàn Xăng dầu Việt Nam", exchange: "HOSE", sectorId: "dau-khi", basePrice: 42.4, avgVol10d: 1940000, pe: 16.2, pb: 2.0, roe: 12.8, stage2: true, sepaScore: 75 },
  { symbol: "OIL", name: "Tổng Công ty Dầu Việt Nam", exchange: "UPCOM", sectorId: "dau-khi", basePrice: 12.8, avgVol10d: 2650000, pe: 22.1, pb: 1.2, roe: 5.6, stage2: true, sepaScore: 77 },
  { symbol: "PVT", name: "Tổng Công ty CP Vận tải Dầu khí", exchange: "HOSE", sectorId: "dau-khi", basePrice: 28.5, avgVol10d: 3420000, pe: 9.4, pb: 1.4, roe: 15.2, stage2: true, sepaScore: 83 },
  { symbol: "POW", name: "Tổng Công ty Điện lực Dầu khí", exchange: "HOSE", sectorId: "dau-khi", basePrice: 12.6, avgVol10d: 9850000, pe: 23.4, pb: 0.9, roe: 4.1, stage2: false, sepaScore: 63 },
  { symbol: "GEE", name: "Điện lực GELEX", exchange: "HOSE", sectorId: "dau-khi", basePrice: 36.4, avgVol10d: 920000, pe: 8.6, pb: 1.9, roe: 22.4, stage2: true, sepaScore: 88 },
  { symbol: "PC1", name: "Tập đoàn PC1", exchange: "HOSE", sectorId: "dau-khi", basePrice: 26.2, avgVol10d: 3150000, pe: 19.8, pb: 1.5, roe: 7.8, stage2: false, sepaScore: 68 },

  // Cao su
  { symbol: "GVR", name: "Tập đoàn Công nghiệp Cao su VN", exchange: "HOSE", sectorId: "cao-su", basePrice: 33.8, avgVol10d: 4650000, pe: 34.2, pb: 2.6, roe: 7.8, stage2: true, sepaScore: 82 },
  { symbol: "DRI", name: "Đầu tư Cao su Đắk Lắk", exchange: "UPCOM", sectorId: "cao-su", basePrice: 14.2, avgVol10d: 1450000, pe: 11.2, pb: 1.7, roe: 15.4, stage2: true, sepaScore: 80 },
  { symbol: "DPR", name: "Cao su Đồng Phú", exchange: "HOSE", sectorId: "cao-su", basePrice: 41.6, avgVol10d: 780000, pe: 13.4, pb: 1.5, roe: 11.8, stage2: true, sepaScore: 79 },
  { symbol: "DRC", name: "Cao su Đà Nẵng", exchange: "HOSE", sectorId: "cao-su", basePrice: 30.8, avgVol10d: 940000, pe: 12.8, pb: 1.9, roe: 15.1, stage2: false, sepaScore: 67 },
  { symbol: "TRC", name: "Cao su Tây Ninh", exchange: "HOSE", sectorId: "cao-su", basePrice: 54.2, avgVol10d: 210000, pe: 9.6, pb: 1.1, roe: 11.6, stage2: true, sepaScore: 78 },

  // Chứng khoán
  { symbol: "SSI", name: "Chứng khoán SSI", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 26.8, avgVol10d: 21400000, pe: 16.8, pb: 2.0, roe: 12.6, stage2: true, sepaScore: 81 },
  { symbol: "VCI", name: "Chứng khoán Vietcap", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 35.4, avgVol10d: 7650000, pe: 22.4, pb: 2.4, roe: 11.2, stage2: true, sepaScore: 84 },
  { symbol: "HCM", name: "Chứng khoán TP.HCM", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 29.8, avgVol10d: 8920000, pe: 19.6, pb: 2.1, roe: 11.4, stage2: true, sepaScore: 83 },
  { symbol: "VND", name: "Chứng khoán VNDIRECT", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 14.8, avgVol10d: 18500000, pe: 11.4, pb: 1.2, roe: 10.8, stage2: false, sepaScore: 62 },
  { symbol: "SHS", name: "Chứng khoán Sài Gòn - Hà Nội", exchange: "HNX", sectorId: "chung-khoan", basePrice: 14.2, avgVol10d: 16200000, pe: 13.8, pb: 1.1, roe: 8.6, stage2: false, sepaScore: 66 },
  { symbol: "MBS", name: "Chứng khoán MB", exchange: "HNX", sectorId: "chung-khoan", basePrice: 29.4, avgVol10d: 6450000, pe: 18.2, pb: 2.6, roe: 15.1, stage2: true, sepaScore: 85 },
  { symbol: "FTS", name: "Chứng khoán FPT", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 44.8, avgVol10d: 3250000, pe: 24.5, pb: 3.4, roe: 14.2, stage2: true, sepaScore: 84 },
  { symbol: "BSI", name: "Chứng khoán BIDV", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 48.2, avgVol10d: 1450000, pe: 23.1, pb: 2.1, roe: 9.8, stage2: true, sepaScore: 80 },
  { symbol: "VIX", name: "Chứng khoán VIX", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 11.2, avgVol10d: 26500000, pe: 14.2, pb: 1.1, roe: 8.2, stage2: false, sepaScore: 67 },
  { symbol: "ORS", name: "Chứng khoán Tiên Phong", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 14.4, avgVol10d: 7120000, pe: 15.6, pb: 1.3, roe: 8.8, stage2: false, sepaScore: 68 },
  { symbol: "VDS", name: "Chứng khoán Rồng Việt", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 21.2, avgVol10d: 2150000, pe: 13.4, pb: 1.9, roe: 14.6, stage2: true, sepaScore: 78 },
  { symbol: "BVS", name: "Chứng khoán Bảo Việt", exchange: "HNX", sectorId: "chung-khoan", basePrice: 38.6, avgVol10d: 890000, pe: 14.1, pb: 1.2, roe: 8.9, stage2: true, sepaScore: 79 },
  { symbol: "AAS", name: "Chứng khoán SmartInvest", exchange: "UPCOM", sectorId: "chung-khoan", basePrice: 12.1, avgVol10d: 1950000, pe: 18.4, pb: 1.1, roe: 6.4, stage2: true, sepaScore: 77 },
  { symbol: "APG", name: "Chứng khoán APG", exchange: "HOSE", sectorId: "chung-khoan", basePrice: 9.6, avgVol10d: 2450000, pe: 21.2, pb: 0.9, roe: 4.5, stage2: false, sepaScore: 64 },

  // Dệt may
  { symbol: "TNG", name: "Đầu tư & Thương mại TNG", exchange: "HNX", sectorId: "det-may", basePrice: 25.4, avgVol10d: 3120000, pe: 10.6, pb: 1.6, roe: 15.8, stage2: true, sepaScore: 81 },
  { symbol: "MSH", name: "May Sông Hồng", exchange: "HOSE", sectorId: "det-may", basePrice: 51.2, avgVol10d: 540000, pe: 11.4, pb: 2.0, roe: 18.4, stage2: true, sepaScore: 83 },
  { symbol: "VGT", name: "Tập đoàn Dệt May Việt Nam", exchange: "UPCOM", sectorId: "det-may", basePrice: 14.8, avgVol10d: 2650000, pe: 19.2, pb: 1.0, roe: 5.4, stage2: true, sepaScore: 76 },
  { symbol: "TCM", name: "Dệt may Thành Công", exchange: "HOSE", sectorId: "det-may", basePrice: 46.8, avgVol10d: 1980000, pe: 18.4, pb: 2.2, roe: 12.1, stage2: true, sepaScore: 79 },
  { symbol: "STK", name: "Sợi Thế Kỷ", exchange: "HOSE", sectorId: "det-may", basePrice: 26.5, avgVol10d: 320000, pe: 24.1, pb: 1.5, roe: 6.2, stage2: false, sepaScore: 61 },

  // Hàng không
  { symbol: "ACV", name: "Tổng Công ty Cảng Hàng không VN", exchange: "UPCOM", sectorId: "hang-khong", basePrice: 124.5, avgVol10d: 680000, pe: 24.8, pb: 4.9, roe: 21.2, stage2: true, sepaScore: 86 },
  { symbol: "HVN", name: "Tổng Công ty Hàng không VN", exchange: "HOSE", sectorId: "hang-khong", basePrice: 26.4, avgVol10d: 4850000, pe: 10.2, pb: null, roe: 28.4, stage2: true, sepaScore: 84 },
  { symbol: "VJC", name: "Hàng không Vietjet", exchange: "HOSE", sectorId: "hang-khong", basePrice: 104.2, avgVol10d: 1120000, pe: 38.6, pb: 3.4, roe: 9.2, stage2: false, sepaScore: 66 },
  { symbol: "SCS", name: "Dịch vụ Hàng hóa Sài Gòn", exchange: "HOSE", sectorId: "hang-khong", basePrice: 82.4, avgVol10d: 240000, pe: 12.6, pb: 5.4, roe: 44.2, stage2: true, sepaScore: 82 },
  { symbol: "AST", name: "Dịch vụ Hàng không Taseco", exchange: "HOSE", sectorId: "hang-khong", basePrice: 55.8, avgVol10d: 190000, pe: 15.8, pb: 4.2, roe: 27.4, stage2: false, sepaScore: 69 },

  // Bất động sản & Xây dựng
  { symbol: "VHM", name: "Vinhomes", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 43.2, avgVol10d: 12400000, pe: 6.4, pb: 0.9, roe: 15.6, stage2: false, sepaScore: 68 },
  { symbol: "VIC", name: "Tập đoàn Vingroup", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 42.1, avgVol10d: 3850000, pe: 28.4, pb: 1.2, roe: 4.5, stage2: false, sepaScore: 61 },
  { symbol: "KDH", name: "Đầu tư & Kinh doanh Nhà Khang Điền", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 36.4, avgVol10d: 3920000, pe: 32.1, pb: 1.9, roe: 6.4, stage2: true, sepaScore: 80 },
  { symbol: "NLG", name: "Đầu tư Nam Long", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 41.2, avgVol10d: 2840000, pe: 24.6, pb: 1.6, roe: 7.2, stage2: true, sepaScore: 78 },
  { symbol: "DXG", name: "Tập đoàn Đất Xanh", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 17.4, avgVol10d: 16800000, pe: 34.2, pb: 1.1, roe: 3.4, stage2: true, sepaScore: 77 },
  { symbol: "DIG", name: "Tổng Công ty CP Đầu tư PT Xây dựng", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 21.8, avgVol10d: 14500000, pe: 46.5, pb: 1.7, roe: 3.8, stage2: false, sepaScore: 65 },
  { symbol: "PDR", name: "Phát triển Bất động sản Phát Đạt", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 22.1, avgVol10d: 11200000, pe: 26.8, pb: 1.8, roe: 6.9, stage2: false, sepaScore: 67 },
  { symbol: "CEO", name: "Tập đoàn C.E.O", exchange: "HNX", sectorId: "bat-dong-san", basePrice: 15.2, avgVol10d: 9850000, pe: 31.4, pb: 1.3, roe: 4.2, stage2: false, sepaScore: 66 },
  { symbol: "NVL", name: "Tập đoàn Đầu tư Địa ốc No Va", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 11.4, avgVol10d: 19400000, pe: null, pb: 0.6, roe: -2.1, stage2: false, sepaScore: 52 },
  { symbol: "KBC", name: "Phát triển Đô thị Kinh Bắc", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 29.6, avgVol10d: 8650000, pe: 24.2, pb: 1.2, roe: 5.4, stage2: true, sepaScore: 81 },
  { symbol: "IDC", name: "Tổng Công ty IDICO", exchange: "HNX", sectorId: "bat-dong-san", basePrice: 58.4, avgVol10d: 2650000, pe: 9.8, pb: 3.4, roe: 36.2, stage2: true, sepaScore: 85 },
  { symbol: "SZC", name: "Sonadezi Châu Đức", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 42.6, avgVol10d: 2850000, pe: 22.8, pb: 2.5, roe: 11.4, stage2: true, sepaScore: 84 },
  { symbol: "CII", name: "Đầu tư Hạ tầng Kỹ thuật TP.HCM", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 15.8, avgVol10d: 7450000, pe: 14.6, pb: 0.9, roe: 6.5, stage2: false, sepaScore: 68 },
  { symbol: "CTD", name: "Xây dựng Coteccons", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 72.4, avgVol10d: 1650000, pe: 19.4, pb: 0.9, roe: 4.9, stage2: true, sepaScore: 82 },
  { symbol: "VCG", name: "Tổng Công ty CP Xuất nhập khẩu & XD", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 19.2, avgVol10d: 6850000, pe: 14.8, pb: 1.4, roe: 9.6, stage2: false, sepaScore: 69 },
  { symbol: "HHV", name: "Đầu tư Hạ tầng Giao thông Đèo Cả", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 12.4, avgVol10d: 5920000, pe: 13.6, pb: 0.6, roe: 4.8, stage2: false, sepaScore: 66 },
  { symbol: "HBC", name: "Tập đoàn Xây dựng Hòa Bình", exchange: "UPCOM", sectorId: "bat-dong-san", basePrice: 6.8, avgVol10d: 3250000, pe: 11.2, pb: 1.5, roe: 13.4, stage2: false, sepaScore: 60 },
  { symbol: "TIG", name: "Tập đoàn Đầu tư Thăng Long", exchange: "HNX", sectorId: "bat-dong-san", basePrice: 13.4, avgVol10d: 4120000, pe: 12.1, pb: 1.1, roe: 9.2, stage2: true, sepaScore: 80 },
  { symbol: "DXS", name: "Dịch vụ Bất động sản Đất Xanh", exchange: "HOSE", sectorId: "bat-dong-san", basePrice: 7.4, avgVol10d: 4850000, pe: 28.6, pb: 0.7, roe: 2.6, stage2: false, sepaScore: 62 },

  // Thép & Vật liệu XD
  { symbol: "HPG", name: "Tập đoàn Hòa Phát", exchange: "HOSE", sectorId: "thep-vlxd", basePrice: 27.6, avgVol10d: 26800000, pe: 14.8, pb: 1.6, roe: 11.2, stage2: true, sepaScore: 83 },
  { symbol: "HSG", name: "Tập đoàn Hoa Sen", exchange: "HOSE", sectorId: "thep-vlxd", basePrice: 21.4, avgVol10d: 11200000, pe: 18.2, pb: 1.2, roe: 6.8, stage2: false, sepaScore: 70 },
  { symbol: "NKG", name: "Thép Nam Kim", exchange: "HOSE", sectorId: "thep-vlxd", basePrice: 21.9, avgVol10d: 9450000, pe: 15.6, pb: 1.1, roe: 7.4, stage2: false, sepaScore: 71 },
  { symbol: "VGS", name: "Ống thép Việt Đức", exchange: "HNX", sectorId: "thep-vlxd", basePrice: 36.4, avgVol10d: 1650000, pe: 21.4, pb: 1.9, roe: 9.2, stage2: true, sepaScore: 80 },
  { symbol: "BMP", name: "Nhựa Bình Minh", exchange: "HOSE", sectorId: "thep-vlxd", basePrice: 124.8, avgVol10d: 290000, pe: 10.2, pb: 3.6, roe: 36.4, stage2: true, sepaScore: 87 },
  { symbol: "NTP", name: "Nhựa Thiếu niên Tiền Phong", exchange: "HNX", sectorId: "thep-vlxd", basePrice: 64.2, avgVol10d: 580000, pe: 12.1, pb: 2.6, roe: 22.1, stage2: true, sepaScore: 85 },
  { symbol: "HT1", name: "Xi măng VICEM Hà Tiên", exchange: "HOSE", sectorId: "thep-vlxd", basePrice: 12.2, avgVol10d: 1850000, pe: 38.4, pb: 0.9, roe: 2.4, stage2: false, sepaScore: 59 },
  { symbol: "HII", name: "An Tiến Industries", exchange: "HOSE", sectorId: "thep-vlxd", basePrice: 6.2, avgVol10d: 1420000, pe: 14.5, pb: 0.6, roe: 4.4, stage2: false, sepaScore: 61 },

  // Công nghệ & Viễn thông
  { symbol: "FPT", name: "Tập đoàn FPT", exchange: "HOSE", sectorId: "cong-nghe", basePrice: 142.5, avgVol10d: 4850000, pe: 26.8, pb: 6.9, roe: 27.8, stage2: true, sepaScore: 94 },
  { symbol: "CMG", name: "Tập đoàn Công nghệ CMC", exchange: "HOSE", sectorId: "cong-nghe", basePrice: 54.6, avgVol10d: 1920000, pe: 28.4, pb: 3.8, roe: 14.1, stage2: true, sepaScore: 85 },
  { symbol: "CTR", name: "Công trình Viettel", exchange: "HOSE", sectorId: "cong-nghe", basePrice: 132.4, avgVol10d: 980000, pe: 28.2, pb: 8.1, roe: 29.6, stage2: true, sepaScore: 89 },
  { symbol: "VGI", name: "Đầu tư Quốc tế Viettel", exchange: "UPCOM", sectorId: "cong-nghe", basePrice: 88.6, avgVol10d: 2450000, pe: 42.5, pb: 7.4, roe: 18.2, stage2: true, sepaScore: 86 },
  { symbol: "ELC", name: "Công nghệ - Viễn thông ELCOM", exchange: "HOSE", sectorId: "cong-nghe", basePrice: 26.8, avgVol10d: 1450000, pe: 22.1, pb: 2.1, roe: 9.8, stage2: true, sepaScore: 80 },
  { symbol: "FOX", name: "Viễn thông FPT", exchange: "UPCOM", sectorId: "cong-nghe", basePrice: 96.4, avgVol10d: 320000, pe: 16.4, pb: 5.1, roe: 32.4, stage2: true, sepaScore: 84 },

  // Bảo hiểm
  { symbol: "BVH", name: "Tập đoàn Bảo Việt", exchange: "HOSE", sectorId: "bao-hiem", basePrice: 46.8, avgVol10d: 1240000, pe: 17.8, pb: 1.5, roe: 8.9, stage2: true, sepaScore: 76 },
  { symbol: "PVI", name: "Tổng Công ty Cổ phần PVI", exchange: "HNX", sectorId: "bao-hiem", basePrice: 54.2, avgVol10d: 320000, pe: 12.4, pb: 1.6, roe: 13.4, stage2: true, sepaScore: 80 },
  { symbol: "MIG", name: "Bảo hiểm Quân Đội", exchange: "HOSE", sectorId: "bao-hiem", basePrice: 18.4, avgVol10d: 1450000, pe: 13.6, pb: 1.6, roe: 12.1, stage2: false, sepaScore: 67 },
  { symbol: "BMI", name: "Tổng Công ty CP Bảo Minh", exchange: "HOSE", sectorId: "bao-hiem", basePrice: 23.6, avgVol10d: 460000, pe: 11.2, pb: 1.1, roe: 10.2, stage2: false, sepaScore: 65 },
  { symbol: "BIC", name: "Bảo hiểm BIDV", exchange: "HOSE", sectorId: "bao-hiem", basePrice: 32.4, avgVol10d: 280000, pe: 8.4, pb: 1.4, roe: 17.2, stage2: true, sepaScore: 79 },
];

export const STOCK_SEED_MAP = new Map(VN_STOCK_UNIVERSE.map((s) => [s.symbol, s]));

export const DEFAULT_WATCHLIST = ["FPT", "SSI", "HPG", "MWG", "VND"];

export const MACRO_SECTOR_BRIEFS: MacroSectorBrief[] = [
  {
    sectorId: "ngan-hang",
    sectorName: "Ngân hàng",
    bias: "TÍCH CỰC",
    coreThesis: "Tăng trưởng tín dụng toàn hệ thống giữ nhịp cao, NIM ổn định nhờ chi phí vốn (COF) duy trì nền thấp và tỷ lệ CASA hồi phục ở nhóm NHTM tư nhân đầu ngành.",
    last24hCatalyst: "NHNN duy trì bơm thanh khoản OMO linh hoạt giữ lãi suất liên ngân hàng ổn định; nhóm ngân hàng top đầu công bố kế hoạch tăng vốn điều lệ và chia cổ tức bằng cổ phiếu.",
    companyNews: [
      { symbol: "LPB", title: "Dòng tiền tổ chức gia tăng mạnh sau khi bứt phá vùng tích lũy đỉnh 52 tuần", time: "09:05", sentiment: "pos" },
      { symbol: "CTG", title: "Tín dụng doanh nghiệp lớn và bán lẻ cải thiện biên lợi nhuận quý", time: "08:42", sentiment: "pos" },
      { symbol: "TCB", title: "CASA dẫn đầu toàn ngành, định giá P/B hấp dẫn so với tăng trưởng LNST", time: "08:15", sentiment: "pos" },
      { symbol: "NVB", title: "Thanh khoản đột biến vượt trung bình 10 phiên, lực cầu chủ động áp đảo", time: "09:10", sentiment: "pos" },
    ],
  },
  {
    sectorId: "cong-nghe",
    sectorName: "Công nghệ & Viễn thông",
    bias: "TÍCH CỰC",
    coreThesis: "Làn sóng chuyển đổi số, AI Factory và đầu tư hạ tầng 5G/Data Center tạo động lực tăng trưởng kép 20–25%/năm cho nhóm đầu ngành.",
    last24hCatalyst: "Doanh thu ký mới mảng CNTT nước ngoài tiếp tục lập kỷ lục mới tại thị trường Nhật Bản & APAC; đấu giá băng tần 5G thúc đẩy đầu tư trạm BTS.",
    companyNews: [
      { symbol: "FPT", title: "Mảng AI Cloud và dịch vụ CNTT nước ngoài duy trì biên lợi nhuận cao", time: "09:02", sentiment: "pos" },
      { symbol: "CTR", title: "Mở rộng hạ tầng TowerCo và thi công trạm 5G trên toàn quốc", time: "08:30", sentiment: "pos" },
      { symbol: "CMG", title: "Đẩy mạnh dự án trung tâm dữ liệu siêu quy mô (Hyperscale DC)", time: "07:55", sentiment: "pos" },
    ],
  },
  {
    sectorId: "chung-khoan",
    sectorName: "Chứng khoán",
    bias: "TÍCH CỰC",
    coreThesis: "Kỳ vọng nâng hạng thị trường FTSE & triển khai hệ thống KRX kết hợp mặt bằng thanh khoản cải thiện thúc đẩy mảng môi giới và cho vay margin.",
    last24hCatalyst: "Cơ chế Non-Prefunding (NPF) cho nhà đầu tư tổ chức nước ngoài vận hành thông suốt, thu hút dòng tiền ETF quay lại mua ròng.",
    companyNews: [
      { symbol: "SSI", title: "Dư nợ margin mở rộng cùng thị phần môi giới dẫn đầu sàn HOSE", time: "08:50", sentiment: "pos" },
      { symbol: "MBS", title: "Lợi nhuận quý tăng trưởng mạnh nhờ tự doanh trái phiếu & margin", time: "08:25", sentiment: "pos" },
      { symbol: "VCI", title: "Hoạt động IB và tư vấn M&A ghi nhận thêm nhiều thương vụ lớn", time: "08:05", sentiment: "pos" },
    ],
  },
  {
    sectorId: "ban-le",
    sectorName: "Bán lẻ",
    bias: "TÍCH CỰC",
    coreThesis: "Sức mua nội địa phục hồi rõ nét, biên lợi nhuận chuỗi bách hóa và nhà thuốc bước vào điểm hòa vốn/có lãi bền vững.",
    last24hCatalyst: "Tổng mức bán lẻ hàng hóa và dịch vụ tiêu dùng tăng tốc; nhu cầu trang sức và thiết bị công nghệ tăng mạnh dịp cao điểm.",
    companyNews: [
      { symbol: "PNJ", title: "Doanh thu kênh bán lẻ trang sức bứt tốc, mở mới nhiều cửa hàng flagship", time: "09:08", sentiment: "pos" },
      { symbol: "MWG", title: "Chuỗi Bách Hóa Xanh tối ưu doanh thu/cửa hàng và mở rộng miền Trung", time: "08:40", sentiment: "pos" },
      { symbol: "FRT", title: "Long Châu tiếp tục mở rộng hệ sinh thái tiêm chủng & chăm sóc sức khỏe", time: "08:12", sentiment: "pos" },
    ],
  },
  {
    sectorId: "cang-van-tai",
    sectorName: "Cảng & Vận tải",
    bias: "TÍCH CỰC",
    coreThesis: "Sản lượng container xuất nhập khẩu qua cụm cảng Hải Phòng & Cái Mép tăng trưởng hai chữ số; giá cước thuê tàu định hạn neo cao.",
    last24hCatalyst: "Kim ngạch xuất khẩu sang Mỹ và EU duy trì mức tăng tích cực, đẩy công suất khai thác cảng nước sâu lên trên 90%.",
    companyNews: [
      { symbol: "HAH", title: "Đưa thêm tàu container mới vào khai thác tuyến nội Á sinh lời cao", time: "08:55", sentiment: "pos" },
      { symbol: "VTP", title: "Công viên Logistics thông minh bắt đầu đóng góp dòng tiền tăng trưởng", time: "08:35", sentiment: "pos" },
      { symbol: "GMD", title: "Tiến độ mở rộng cảng Gemalink giai đoạn 2 đúng lộ trình", time: "08:00", sentiment: "pos" },
    ],
  },
  {
    sectorId: "hoa-chat",
    sectorName: "Hóa chất & Phân bón",
    bias: "TÍCH CỰC",
    coreThesis: "Giá phốt pho vàng (P4) và axit photphoric trích ly ổn định cùng nhu cầu ngành bán dẫn & pin LFP toàn cầu phục hồi.",
    last24hCatalyst: "Chính sách thuế VAT phân bón mới giúp doanh nghiệp sản xuất nội địa tiết kiệm đáng kể chi phí khấu trừ đầu vào.",
    companyNews: [
      { symbol: "DGC", title: "Đơn hàng xuất khẩu P4 sang Đông Á cải thiện giá bán bình quân", time: "08:48", sentiment: "pos" },
      { symbol: "CSV", title: "Lợi thế cung ứng xút lỏng và hóa chất cơ bản cho công nghiệp nội địa", time: "08:18", sentiment: "pos" },
      { symbol: "DCM", title: "Hết khấu hao nhà máy Đạm Cà Mau giúp dòng tiền tự do dồi dào", time: "07:50", sentiment: "pos" },
    ],
  },
  {
    sectorId: "thep-vlxd",
    sectorName: "Thép & Vật liệu XD",
    bias: "TRUNG TÍNH",
    coreThesis: "Đầu tư công giải ngân mạnh hỗ trợ tiêu thụ thép xây dựng nội địa; kỳ vọng quyết định áp thuế chống bán phá giá HRC tạo biên độ tăng mới.",
    last24hCatalyst: "Sản lượng bán hàng thép cuộn cán nóng (HRC) tăng trưởng khả quan, tồn kho nguyên liệu giá thấp hỗ trợ biên lãi gộp.",
    companyNews: [
      { symbol: "HPG", title: "Khu liên hợp Dung Quất 2 đẩy nhanh tiến độ chạy thử lò cao mới", time: "09:00", sentiment: "pos" },
      { symbol: "BMP", title: "Biên lợi nhuận gộp giữ mức kỷ lục nhờ giá hạt nhựa PVC thấp", time: "08:22", sentiment: "pos" },
      { symbol: "HSG", title: "Cạnh tranh xuất khẩu tôn mạ đòi hỏi tối ưu tồn kho nguyên liệu", time: "08:04", sentiment: "neu" },
    ],
  },
  {
    sectorId: "bat-dong-san",
    sectorName: "Bất động sản & Xây dựng",
    bias: "TRUNG TÍNH",
    coreThesis: "Phân hóa rõ nét: BĐS Khu công nghiệp hưởng lợi trực tiếp từ dòng vốn FDI, trong khi BĐS dân cư dần tháo gỡ pháp lý theo Luật Đất đai mới.",
    last24hCatalyst: "Vốn FDI giải ngân tiếp tục lập đỉnh mới; nhiều dự án hạ tầng trọng điểm phía Nam tăng tốc thi công.",
    companyNews: [
      { symbol: "IDC", title: "Quỹ đất KCN thương phẩm sẵn sàng bàn giao lớn tại Long An & BR-VT", time: "08:45", sentiment: "pos" },
      { symbol: "SZC", title: "Giá cho thuê đất KCN tăng đều theo nhu cầu nhà xưởng vệ tinh", time: "08:20", sentiment: "pos" },
      { symbol: "KDH", title: "Mở bán dự án khu Đông TP.HCM ghi nhận tỷ lệ hấp thụ tích cực", time: "08:10", sentiment: "pos" },
    ],
  },
  {
    sectorId: "dau-khi",
    sectorName: "Dầu khí & Năng lượng",
    bias: "TRUNG TÍNH",
    coreThesis: "Chuỗi dự án khí Lô B - Ô Môn bước vào giai đoạn triển khai EPC tạo backlog công việc dài hạn cho nhóm thượng nguồn.",
    last24hCatalyst: "Giá dầu Brent biến động quanh vùng cân bằng; Quy hoạch điện VIII thúc đẩy dự án điện khí LNG và truyền tải.",
    companyNews: [
      { symbol: "PVS", title: "Backlog mảng M&C điện gió ngoài khơi và dầu khí vượt nhiều tỷ USD", time: "08:52", sentiment: "pos" },
      { symbol: "GEE", title: "Doanh thu thiết bị điện tăng mạnh theo tiến độ lưới điện 500kV", time: "08:31", sentiment: "pos" },
      { symbol: "BSR", title: "Hoàn tất bảo dưỡng tổng thể, vận hành vượt công suất thiết kế", time: "08:08", sentiment: "neu" },
    ],
  },
  {
    sectorId: "thuc-pham",
    sectorName: "Thực phẩm & Nông nghiệp",
    bias: "TÍCH CỰC",
    coreThesis: "Giá heo hơi giữ nền cao cùng chi phí thức ăn chăn nuôi giảm giúp nhóm chăn nuôi bứt phá; xuất khẩu cá tra phục hồi đơn hàng Mỹ.",
    last24hCatalyst: "Nhu cầu nhập khẩu thủy sản và thực phẩm chế biến tăng tốc trước mùa lễ hội cuối năm.",
    companyNews: [
      { symbol: "DBC", title: "Biên lợi nhuận mảng chăn nuôi heo cải thiện mạnh cùng nhà máy vắc-xin", time: "08:38", sentiment: "pos" },
      { symbol: "MCH", title: "Tăng trưởng cao cấp hóa danh mục gia vị và đồ uống đóng chai", time: "08:14", sentiment: "pos" },
      { symbol: "VHC", title: "Sản lượng xuất khẩu fillet cá tra sang Mỹ hồi phục tích cực", time: "07:58", sentiment: "pos" },
    ],
  },
  {
    sectorId: "cao-su",
    sectorName: "Cao su",
    bias: "TÍCH CỰC",
    coreThesis: "Giá cao su tự nhiên thế giới neo vùng đỉnh nhiều năm kết hợp câu chuyện chuyển đổi đất cao su sang đất khu công nghiệp.",
    last24hCatalyst: "Nguồn cung cao su khu vực Đông Nam Á thắt chặt do thời tiết bất lợi, hỗ trợ giá bán xuất khẩu.",
    companyNews: [
      { symbol: "GVR", title: "Đẩy nhanh phê duyệt quy hoạch các KCN mới trên quỹ đất cao su", time: "08:44", sentiment: "pos" },
      { symbol: "DRI", title: "Doanh thu mủ cao su tăng trưởng vượt trội nhờ giá bán bình quân cao", time: "08:11", sentiment: "pos" },
    ],
  },
  {
    sectorId: "det-may",
    sectorName: "Dệt may",
    bias: "TRUNG TÍNH",
    coreThesis: "Đơn hàng xuất khẩu từ Mỹ & EU đã lấp đầy lịch sản xuất quý tới nhờ dịch chuyển đơn hàng từ các thị trường đối thủ.",
    last24hCatalyst: "Tồn kho bán lẻ thời trang tại Mỹ giảm về mức thấp nhất 2 năm, kích hoạt chu kỳ nhập hàng mới.",
    companyNews: [
      { symbol: "TNG", title: "Đơn hàng FOB tăng tỷ trọng giúp mở rộng biên lợi nhuận gộp", time: "08:28", sentiment: "pos" },
      { symbol: "MSH", title: "Nhà máy mới đi vào vận hành, tăng công suất may mặc xuất khẩu", time: "07:45", sentiment: "pos" },
    ],
  },
  {
    sectorId: "hang-khong",
    sectorName: "Hàng không",
    bias: "TÍCH CỰC",
    coreThesis: "Lượng khách quốc tế đến Việt Nam vượt đỉnh trước dịch, kết hợp tiến độ dự án Sân bay Long Thành tạo động lực dài hạn.",
    last24hCatalyst: "Giá nhiên liệu bay Jet A1 hạ nhiệt giúp cải thiện mạnh biên lợi nhuận khai thác của các hãng bay.",
    companyNews: [
      { symbol: "ACV", title: "Sản lượng hành khách quốc tế tăng mạnh, tiến độ Long Thành tăng tốc", time: "08:56", sentiment: "pos" },
      { symbol: "HVN", title: "Hiệu suất sử dụng ghế cao trên các đường bay quốc tế trọng điểm", time: "08:19", sentiment: "pos" },
    ],
  },
  {
    sectorId: "bao-hiem",
    sectorName: "Bảo hiểm",
    bias: "THẬN TRỌNG",
    coreThesis: "Nhóm phòng thủ với lượng tiền gửi dồi dào, nhạy cảm với xu hướng lãi suất huy động và chi phí bồi thường thiên tai.",
    last24hCatalyst: "Doanh thu phí bảo hiểm phi nhân thọ giữ ổn định; thị trường theo dõi diễn biến lãi suất trái phiếu chính phủ 10 năm.",
    companyNews: [
      { symbol: "PVI", title: "Giữ vị thế dẫn đầu thị phần bảo hiểm công nghiệp và tái bảo hiểm", time: "08:33", sentiment: "pos" },
      { symbol: "BVH", title: "Danh mục tiền gửi và trái phiếu an toàn tạo nguồn thu tài chính đều", time: "08:02", sentiment: "neu" },
    ],
  },
  {
    sectorId: "khac",
    sectorName: "Khác",
    bias: "TÍCH CỰC",
    coreThesis: "Các doanh nghiệp đầu ngành thiết bị điện, nước sạch, văn phòng phẩm và công nghiệp phụ trợ có câu chuyện tăng trưởng riêng biệt.",
    last24hCatalyst: "Dòng tiền đầu cơ và trung hạn luân chuyển mạnh vào các mã midcap có nền tích lũy chặt và thanh khoản bùng nổ.",
    companyNews: [
      { symbol: "GEX", title: "Mảng thiết bị điện và hạ tầng KCN ghi nhận doanh thu tăng mạnh", time: "08:47", sentiment: "pos" },
      { symbol: "REE", title: "Thủy điện cải thiện sản lượng nhờ pha La Nina thuận lợi", time: "08:16", sentiment: "pos" },
      { symbol: "VVS", title: "Cầu mua chủ động đẩy giá sát vùng trần trong phiên sáng", time: "09:06", sentiment: "pos" },
    ],
  },
];
