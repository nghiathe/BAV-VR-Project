/**
 * App settings – read/write from localStorage.
 * Shape matches the admin Settings form. Ready to swap for API later.
 */
import { ref, readonly } from 'vue';

const STORAGE_KEY = 'app-settings';

/** Default English history text used when locale is not 'vi'. */
export const DEFAULT_HISTORY_FULL_TEXT_EN = `Period 1961–1975:

The Advanced Banking Professional School was established under Government Decision No. 3072-VG dated September 13, 1961, with the primary mission of training high-school graduates to become mid-level banking officers, upgrading elementary and intermediate professional staff to the Advanced Banking Professional level, and providing part-time university-level training for banking personnel.

Period 1976–1992:

The Director-General of the State Bank of Vietnam signed Decision No. 1229/NH-TCCB dated December 16, 1976, establishing Branch II of the Advanced Banking Professional School in Ho Chi Minh City to provide in-service and part-time training for banking staff in the southern provinces.

On October 18, 1978, the Prime Minister signed Decision No. 264/CP, authorising the State Bank of Vietnam to open a college-level programme within the Advanced Banking Professional School from the 1978–1979 academic year, to train practical banking graduates for national development.

On May 3, 1980, the Prime Minister signed Decision No. 149/TTg, permitting the State Bank of Vietnam to open a Banking Professional University class in Ho Chi Minh City for training banking staff in the southern provinces.

Period 1993–1997:

The Banking Training and Research Center was established under Government Decision No. 112-TTg dated March 23, 1993, by reorganising the Monetary-Credit Institute, the Hanoi and Ho Chi Minh City Advanced Banking Professional Schools, and Banking Secondary Schools I through IV.

On March 8, 1996, the Prime Minister signed Decision No. 143-TTg, assigning postgraduate training responsibilities to the Banking Science Institute (State Bank of Vietnam).

Period 1998 to present:

The Banking Academy of Vietnam (BAV) was established under Government Decision No. 30/1998/QĐ-TTg dated February 9, 1998, by reorganising the Banking Training and Research Center. BAV is a state institution for banking training and research, with responsibilities including: (i) training banking and monetary-credit professionals at vocational, undergraduate, and postgraduate levels; (ii) providing banking professional development and technology training; (iii) conducting scientific research and technology transfer in banking; (iv) pursuing domestic and international cooperation in banking training and research in accordance with national regulations. (The Ho Chi Minh City Branch was later designated as Ho Chi Minh City University of Banking under Decision No. 174/2003/QĐ-TTg dated August 20, 2003.)

On March 24, 1998, the Governor of the State Bank signed Decision No. 107/1998/QĐ-NHNN9 on BAV's Charter of Organisation and Operation, designating it as a public-service entity with legal status, its own accounts and seal, headquartered in Hanoi with branches in Ho Chi Minh City, Phu Yen, Bac Ninh, and Ha Tay.

On January 12, 2004, the Governor signed Decision No. 48/2004/QĐ-NHNN, confirming BAV as a public-service entity headquartered in Hanoi with Bac Ninh and Phu Yen Branches.

On April 29, 2009, the Governor signed Decision No. 1009/QĐ-NHNN defining the functions, duties, and organisational structure of BAV.

On March 16, 2012, the Governor signed Decision No. 433/QĐ-NHNN on the organisational model of BAV, replacing Decision No. 1009/QĐ-NHNN.

On February 26, 2014, the Governor signed Decision No. 327/QĐ-NHNN on the organisational model of BAV to strengthen operations in line with new economic development conditions.

On July 20, 2017, the Governor signed Decision No. 1518/QĐ-NHNN on the organisational structure of BAV to further consolidate operations in the context of international integration.

On May 27, 2020, the Governor signed Decision No. 997/QĐ-NHNN recognising the BAV Council for the 2020–2025 term comprising 17 members, and appointing Assoc. Prof. Dr. Dao Minh Phuc as Chairman.

On December 30, 2021, the Governor signed Decision No. 2090/QĐ-NHNN recognising Dr. Bui Huu Toan as Chairman of the BAV Council for the 2020–2025 term.

Throughout its history, BAV has grown from a specialised banking training institution into a multi-disciplinary university. Faculty quality and professionalism have steadily advanced, and graduates are well-equipped to meet employer and societal demands, affirming BAV's standing as one of Vietnam's leading institutions in economics and finance education. In recent years, BAV has actively expanded international cooperation through faculty and student exchanges and joint programmes with prestigious universities worldwide. Its scientific research, policy advisory, and technology transfer activities have driven educational quality and contributed effectively to the national economy.

In recognition of its outstanding contributions to education and training, BAV has received numerous prestigious honours from the Party and State:

- First, Second, and Third Class Labour Medals; First, Second, and Third Class Independence Medals for the Banking Academy of Vietnam.
- First and Second Class Labour Medals for Bac Ninh Branch.
- Second and Third Class Labour Medals for Phu Yen Branch.
- Second Class Labour Medal for Son Tay Training Facility.
- 18 Labour Medals of various classes for BAV leaders, managers, and lecturers over the years.

The Lao PDR has also honoured BAV with: the Ixala Order (Independence Medal), First Class, for the Banking Academy; the Ixala Order, First Class, for the Son Tay Facility; and Ixala Orders of various classes for more than 100 BAV leaders, managers, and lecturers over the years.`;

/** Nội dung mặc định "Lịch sử hình thành và phát triển" – dùng khi chưa cấu hình trong Settings. */
const DEFAULT_HISTORY_FULL_TEXT = `Giai đoạn 1961-1975:

Trường Cao cấp nghiệp vụ Ngân hàng được thành lập theo Quyết định số 3072-VG ngày 13/9/1961 của Thủ tướng Chính phủ với nhiệm vụ chủ yếu là đào tạo học sinh phổ thông trở thành cán bộ trung cấp ngân hàng, bổ túc cán bộ sơ cấp, trung cấp nghiệp vụ thành cán bộ có trình độ Cao cấp nghiệp vụ Ngân hàng và trình độ đại học chuyên tu, tại chức cho đội ngũ cán bộ ngân hàng.

Giai đoạn 1976-1992:

Tổng Giám đốc Ngân hàng Nhà nước Việt Nam đã ký quyết định số 1229/NH-TCCB ngày 16/12/1976 về việc thành lập cơ sở II Trường Cao cấp nghiệp vụ Ngân hàng mở cơ sở hai đặt tại Thành phố Hồ Chí Minh để đào tạo hệ chuyên tu và tại chức cho cán bộ trong ngành ở các tỉnh phía Nam.

Ngày 18/10/1978, Thủ tướng Chính phủ thay mặt Hội đồng Chính phủ ký Quyết định số 264/CP cho phép Ngân hàng Nhà nước Việt Nam mở hệ cao đẳng trong Trường chuyên tu cao cấp Ngân hàng, bắt đầu từ năm học 1978-1979, để đào tạo cán bộ đại học thực hành Ngân hàng phục vụ yêu cầu xây dựng và phát triển đất nước.

Ngày 03/5/1980, Thủ tướng Chính phủ ký Quyết định số 149/TTg cho phép Ngân hàng Nhà nước Việt Nam mở một lớp Đại học nghiệp vụ Ngân hàng tại Thành phố Hồ Chí Minh, để đào tạo cán bộ nghiệp vụ Ngân hàng cho các tỉnh phía Nam.

Giai đoạn 1993-1997:

Trung tâm Đào tạo và Nghiên cứu Khoa học Ngân hàng được thành lập theo Quyết định số 112- TTg ngày 23/3/1993 của Thủ tướng Chính phủ trên cơ sở tổ chức lại Viện tiền tệ - Tín dụng, Trường Cao cấp nghiệp vụ Ngân hàng Hà Nội, Trường Cao cấp nghiệp vụ Ngân hàng Thành phố Hồ Chí Minh, Trường Trung học Ngân hàng I, Trường Trung học Ngân hàng II, Trường Trung học Ngân hàng III, Trường Trung học Ngân hàng IV.

Ngày 8/3/1996, Thủ tướng Chính phủ đã ký Quyết định số 143-TTg giao nhiệm vụ đào tạo trên đại học cho Viện Khoa học Ngân hàng (Ngân hàng Nhà nước).

Giai đoạn từ 1998 đến nay:

Học viện Ngân hàng (HVNH) được thành lập theo Quyết định số 30/1998/QĐ-TTg ngày 09/02/1998 của Thủ tướng Chính phủ trên cơ sở tổ chức lại Trung tâm Đào tạo và Nghiên cứu khoa học Ngân hàng. Theo đó, HVNH là tổ chức đào tạo và Nghiên cứu khoa học của Nhà nước về lĩnh vực ngân hàng. HVNH có nhiệm vụ: i) Đào tạo cán bộ ở bậc giáo dục chuyên nghiệp, bậc đại học và trên đại học về lĩnh vực tiền tệ - tín dụng và ngân hàng; ii) Bồi dưỡng nghiệp vụ và công nghệ ngân hàng; iii) Tổ chức nghiên cứu khoa học và công nghệ ngân hàng; iv) Thực hiện hợp tác về đào tạo và nghiên cứu khoa học ngân hàng với các tổ chức trong và ngoài nước theo quy định chung của Nhà nước (Phân viện thành phố Hồ Chí Minh thuộc Học viện Ngân hàng được Thủ tướng Chính phủ quyết định thành lập Trường Đại học Ngân hàng thành phố Hồ Chí Minh theo Quyết định số 174/2003/QĐ-TTg ngày 20/8/2003).

Ngày 24/03/1998, Thống đốc Ngân hàng Nhà nước (NHNN) đã ký ban hành Quyết định số 107/1998/QĐ-NHNN9 quy định Quy chế tổ chức và hoạt động của HVNH đã quy định HVNH là đơn vị sự nghiệp có tư cách pháp nhân, có tài khoản và con dấu riêng, có trụ sở đặt tại thành phố Hà Nội và các cơ sở tại Thành phố Hồ Chí Minh, các tỉnh Phú yên, Bắc Ninh, Hà Tây. Học viện chịu sự lãnh đạo và quản lý trực tiếp của NHNN theo chức năng của Bộ Giáo dục và Đào tạo, Bộ Khoa - Công nghệ và môi trường, các bộ, ngành khác có liên quan; đồng thời chịu sự quản lý theo lãnh thổ của chính quyền địa phương nơi có cơ sở của Học viện.

Ngày 12 /01/2004 Thống đốc NHNN đã ký ban hành Quyết định số 48/2004/QĐ-NHNN thay thế Quyết định số 107/1998/QĐ-NHNN9, HVNH là đơn vị sự nghiệp có tư cách pháp nhân, có tài khoản và con dấu riêng, có trụ sở chính tại thành phố Hà Nội và các Phân viện Bắc Ninh, Phú Yên; HVNH chịu sự lãnh đạo và quản lý trực tiếp của NHNN; chịu sự quản lý nhà nước về giáo dục của Bộ Giáo dục và Đào tạo; chịu sự quản lý nhà nước thuộc thẩm quyền của các Bộ, Ngành khác có liên quan; chịu sự quản lý hành chính theo lãnh thổ của chính quyền địa phương nơi có cơ sở của Học viện theo các quy định của pháp luật.

Ngày 29/4/2009, Thống đốc NHNH đã ký ban hành Quyết định số 1009/QĐ-NHNN quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của HVNH thay thế Quyết định số 48/2004/QĐ-NHNN.

Ngày 16/3/2012, Thống đốc NHNN đã ký ban hành Quyết định số 433/QĐ-NHNN về việc quy định chức năng, nhiệm vụ, quyền hạn và mô hình tổ chức, cơ cấu của HVNH thay thế Quyết định số 1009/QĐ-NHNN ngày 29/4/2009.

Ngày 26/02/2014, Thống đốc NHNN đã ký ban hành Quyết định số 327/QĐ-NHNN về việc quy định chức năng, nhiệm vụ, quyền hạn và mô hình tổ chức, cơ cấu của HVNH thay thế Quyết định số 433/QĐ-NHNN nhằm kiện toàn bộ máy tổ chức và hoạt động của HVNH cho phù hợp điều kiện phát triển kinh tế trong tình hình mới.

Ngày 20/7/2017, Thống đốc NHNN đã ký ban hành Quyết định số 1518/QĐ-NHNN về việc quy định chức năng, nhiệm vụ, quyền hạn và cơ cấu tổ chức của HVNH thay thế Quyết định số 327/QĐ-NHNN ngày 26/02/2014 nhằm kiện toàn bộ máy tổ chức và hoạt động của HVNH cho phù hợp điều kiện phát triển kinh tế trong điều kiện hội nhập.

Ngày 27/05/2020, Thống đốc NHNN đã ký ban hành Quyết định số 997/QĐ-NHNN về việc quyết định công nhận Hội đồng trường Học viện Ngân hàng nhiệm kỳ 2020-2025 gồm 17 thành viên và quyết định bổ nhiệm PGS.TS. Đào Minh Phúc giữ chức vụ Chủ tịch Hội đồng Học viện nhiệm kỳ 2020-2025.

Ngày 30/12/2021, Thống đốc NHNN đã ký ban hành Quyết định số 2090/QĐ-NHNN về việc quyết định công nhận TS. Bùi Hữu Toàn giữ chức vụ Chủ tịch Hội đồng HVNH nhiệm kỳ 2020-2025.

Trong suốt quá trình xây dựng và trưởng thành, HVNH đã phát triển không ngừng. Từ một cơ sở đào tạo chuyên về lĩnh vực tài chính ngân hàng đến nay HVNH đã mở rộng đào tạo theo hướng đa ngành. Trình độ và tính chuyên nghiệp của đội ngũ giảng viên ngày càng được nâng cao. Sinh viên tốt nghiệp đáp ứng tốt các yêu cầu của nhà tuyển dụng và xã hội, góp phần khẳng định vị thế của HVNH là một trong những cơ sở đào tạo về kinh tế hàng đầu của Việt Nam. Những năm gần đây HVNH phát triển mạnh các hoạt động hợp tác đào tạo hợp tác quốc tế thông qua các chương trình trao đổi giảng viên, sinh viên, liên kết đào tạo với nhiều trường đại học có uy tín trên thế giới. Các hoạt động nghiên cứu khoa học, tư vấn chính sách và chuyển giao công nghệ của HVNH đã tạo động lực thúc đầy nâng cao chất lượng đào tạo và đóng góp có hiệu quả cho nền kinh tế.

Với những đóng góp to lớn vào sự nghiệp giáo dục đào tạo, HVNH đã được Đảng và Nhà nước, ghi nhận và trao tặng nhiều phần thưởng, danh hiệu cao quý:

- Huân chương Lao động Hạng Nhất, Hạng Nhì, Hạng Ba; Huân chương Độc lập Hạng Nhất, Hạng Nhì, Hạng Ba cho Học viện Ngân hàng.

- Huân chương Lao động Hạng Hạng Nhất, Hạng Nhì cho Phân viện Bắc Ninh

- Huân chương Lao động Hạng Hạng Nhì, Hạng Ba cho Phân viện Phú Yên

- Huân chương Lao động Hạng Nhì cho Cơ sở đào tạo Sơn Tây

- 18 Huân chương Lao động các hạng cho các cán bộ lãnh đạo, quản lý và giảng viên của Học viện qua các thời kỳ công tác.

Ngoài ra, Nhà nước nước CHDCND Lào cũng đã trao tặng: Huân chương Ixala (Huân chương Độc lập) Hạng Nhất cho Học viện Ngân hàng; Huân chương Ixala Hạng Nhất cho CSĐT Sơn Tây; Huân chương Ixala các hạng cho hơn 100 cán bộ lãnh đạo, quản lý và giảng viên của HVNH qua các thời kỳ công tác.`;

function defaultSettings() {
  return {
    general: {
      siteTitle: 'Phòng Truyền Thống Ảo – Học viện Ngân hàng',
      siteDescription: 'Virtual tradition room of Banking Academy of Vietnam.',
      defaultLanguage: 'vi',
      publicAccessEnabled: true,
    },
    branding: {
      logoUrl: '',
      primaryColor: '#2563eb',
      heroTitle: '',
      heroSubtitle: '',
    },
    contact: {
      websiteUrl: 'https://www.hvnh.edu.vn',
      address: '12 P. Chùa Bộc, Quang Trung, Đống Đa, Hà Nội 100000, Vietnam',
      mapEmbedUrl: '',
      email: 'contact@hvnh.edu.vn',
      phone: '',
    },
    /** Nội dung trang chủ: lịch sử hình thành và phát triển (đoạn intro 6 dòng + full trong dialog) */
    content: {
      historyFullText: DEFAULT_HISTORY_FULL_TEXT,
    },
  };
}

const settings = ref(defaultSettings());

function deepMerge(defaults, stored) {
  const out = { ...defaults };
  for (const key of Object.keys(stored || {})) {
    if (stored[key] != null && typeof stored[key] === 'object' && !Array.isArray(stored[key])) {
      out[key] = deepMerge(defaults[key] || {}, stored[key]);
    } else if (stored[key] !== undefined) {
      out[key] = stored[key];
    }
  }
  return out;
}

function loadFromStorage() {
  if (typeof localStorage === 'undefined') return defaultSettings();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings();
    const parsed = JSON.parse(raw);
    return deepMerge(defaultSettings(), parsed);
  } catch {
    return defaultSettings();
  }
}

function saveToStorage(payload) {
  const next = deepMerge(defaultSettings(), payload);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      console.warn('useSettings: failed to persist', e);
    }
  }
  settings.value = next;
  return next;
}

export function useSettings() {
  const initialized = ref(false);
  function ensureLoaded() {
    if (initialized.value) return;
    settings.value = loadFromStorage();
    initialized.value = true;
  }

  return {
    settings: readonly(settings),
    ensureLoaded,
    loadFromStorage: () => {
      const loaded = loadFromStorage();
      settings.value = loaded;
      initialized.value = true;
      return loaded;
    },
    saveToStorage,
    defaultSettings,
  };
}
