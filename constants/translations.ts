export type Language = 'ID' | 'EN' | 'ZH';
const MESSAGES: Record<string, Record<Language, string>> = {
  home: { ID: 'Beranda', EN: 'Home', ZH: '首页' }, roadmap: { ID: 'Roadmap', EN: 'Roadmap', ZH: '学习路线' }, chatbot: { ID: 'CyberBot', EN: 'CyberBot', ZH: 'CyberBot' }, profile: { ID: 'Profil', EN: 'Profile', ZH: '个人资料' }, settings: { ID: 'Pengaturan', EN: 'Settings', ZH: '设置' }, language: { ID: 'BAHASA', EN: 'LANGUAGE', ZH: '语言' }, appearance: { ID: 'TAMPILAN', EN: 'APPEARANCE', ZH: '外观' }, intro: { ID: 'Sesuaikan pengalaman CyberHub kamu.', EN: 'Personalize your CyberHub experience.', ZH: '自定义你的 CyberHub 体验。' }, darkTheme: { ID: 'Tema gelap', EN: 'Dark theme', ZH: '深色主题' }, lightTheme: { ID: 'Tema terang', EN: 'Light theme', ZH: '浅色主题' }, themeHint: { ID: 'Pilih tampilan yang nyaman', EN: 'Choose your preferred appearance', ZH: '选择你喜欢的外观' }, saved: { ID: 'Pilihan bahasa dan tema tersimpan di perangkat ini.', EN: 'Language and theme preferences are saved on this device.', ZH: '语言和主题偏好已保存在此设备。' }, learningProgress: { ID: 'PROGRES BELAJAR', EN: 'LEARNING PROGRESS', ZH: '学习进度' }, modules: { ID: 'Modul belajar', EN: 'Learning modules', ZH: '学习模块' }, online: { ID: 'Mentor keamanan siber', EN: 'Cybersecurity mentor', ZH: '网络安全导师' }, question: { ID: 'Tanya tentang keamanan siber...', EN: 'Ask about cybersecurity...', ZH: '询问网络安全问题...' }, activities: { ID: 'Aktivitas', EN: 'Activity', ZH: '活动' }, writeup: { ID: 'Writeup', EN: 'Writeups', ZH: '文章' }, likes: { ID: 'Total Like', EN: 'Total likes', ZH: '获赞' }, progress: { ID: 'Progress', EN: 'Progress', ZH: '进度' }, all: { ID: 'Semua', EN: 'All', ZH: '全部' }, search: { ID: 'Cari writeup, CTF, tool...', EN: 'Search writeups, CTFs, tools...', ZH: '搜索文章、CTF、工具...' }, next: { ID: 'Berikutnya:', EN: 'Next:', ZH: '下一步：' }, completed: { ID: 'topik selesai', EN: 'topics complete', ZH: '个主题已完成' }, ethical: { ID: 'Latihan hanya pada sistem yang kamu miliki atau punya izin untuk diuji.', EN: 'Practice only on systems you own or are authorized to test.', ZH: '仅在你拥有或获准测试的系统上练习。' }, onlineStatus: { ID: 'AI server', EN: 'AI server', ZH: '服务器 AI' }, askBack: { ID: 'Kembali', EN: 'Back', ZH: '返回' }, bio: { ID: 'Belajar, berbagi, dan membangun internet yang lebih aman.', EN: 'Learning and sharing to build a safer internet.', ZH: '学习与分享，共建更安全的互联网。' }, myWriteups: { ID: 'Writeup Saya', EN: 'My writeups', ZH: '我的文章' }, savedItems: { ID: 'Tersimpan', EN: 'Saved', ZH: '已收藏' }, myWriteupsDetail: { ID: 'Artikel dan catatan yang kamu bagikan', EN: 'Articles and notes you have shared', ZH: '你分享的文章和笔记' }, savedDetail: { ID: 'Writeup yang ingin dibaca lagi', EN: 'Writeups saved for later', ZH: '稍后阅读的文章' }, settingsDescription: { ID: 'Bahasa dan tampilan aplikasi', EN: 'App language and appearance', ZH: '应用语言和外观' }, tip: { ID: 'Belajar dengan etis. Berbagi dengan aman.', EN: 'Learn ethically. Share safely.', ZH: '合乎道德地学习，安全地分享。' }, notification: { ID: 'Notifikasi', EN: 'Notifications', ZH: '通知' }, createWriteup: { ID: 'Tulis writeup', EN: 'Create a writeup', ZH: '撰写文章' }, noResults: { ID: 'Belum ada writeup yang cocok', EN: 'No matching writeups', ZH: '没有找到相关文章' }, codeCopied: { ID: 'Tersalin', EN: 'Copied', ZH: '已复制' }, copyCode: { ID: 'Salin kode', EN: 'Copy code', ZH: '复制代码' }, share: { ID: 'Bagikan', EN: 'Share', ZH: '分享' }, profilePage: { ID: 'Profil', EN: 'Profile', ZH: '个人资料' }, joined: { ID: 'Bergabung', EN: 'Joined', ZH: '加入于' }, ctfTitle: { ID: 'CTF Matchmaking', EN: 'CTF Matchmaking', ZH: 'CTF 组队' }, ctfSubtitle: { ID: 'Temukan tim untuk kompetisi CTF berikutnya', EN: 'Find a team for your next CTF competition', ZH: '为下一场CTF比赛寻找队伍' }, ctfCreate: { ID: 'Buka Rekrutmen Tim', EN: 'Open Team Recruitment', ZH: '开放队伍招募' }, ctfNoTeams: { ID: 'Belum ada tim yang mencari anggota.', EN: 'No teams looking for members yet.', ZH: '暂无招募队伍。' }, ctfContact: { ID: 'Hubungi', EN: 'Contact', ZH: '联系' }, ctfLookingFor: { ID: 'Mencari:', EN: 'Looking for:', ZH: '招募：' }, loadingText: { ID: 'Memuat...', EN: 'Loading...', ZH: '加载中...' }, emptyState: { ID: 'Belum ada data.', EN: 'No data yet.', ZH: '暂无数据。' }, retryText: { ID: 'Coba lagi', EN: 'Retry', ZH: '重试' }, errorTitle: { ID: 'Terjadi Kesalahan', EN: 'Something Went Wrong', ZH: '出现错误' }, errorMessage: { ID: 'Layanan belum merespons. Coba lagi sebentar.', EN: 'The service did not respond. Please try again shortly.', ZH: '服务暂未响应，请稍后重试。' }, confirmLogout: { ID: 'Yakin keluar?', EN: 'Sign out?', ZH: '确认退出？' }, confirmLogoutMsg: { ID: 'Kamu akan keluar dari akun CyberHub.', EN: 'You will be signed out of your CyberHub account.', ZH: '你将退出 CyberHub 账户。' }, cancelText: { ID: 'Batal', EN: 'Cancel', ZH: '取消' }, typingIndicator: { ID: 'CyberBot sedang mengetik...', EN: 'CyberBot is typing...', ZH: 'CyberBot 正在输入...' }, syncError: { ID: 'Gagal menyimpan progres.', EN: 'Failed to save progress.', ZH: '保存进度失败。' },
};
const LEARNING_MESSAGES: Record<string, Record<Language, string>> = {
  roadmapEyebrow: { ID: 'BELAJAR • LATIHAN • ULANGI', EN: 'LEARN • PRACTICE • REPEAT', ZH: '学习 • 练习 • 复习' },
  roadmapTitle: { ID: 'Jalur Belajar', EN: 'Learning paths', ZH: '学习路线' },
  roadmapSubtitle: { ID: 'Pilih fokus dan pelajari materi langkah demi langkah.', EN: 'Choose a focus and learn one module at a time.', ZH: '选择方向，循序渐进地学习。' },
  chooseFocus: { ID: 'Pilih fokus', EN: 'Choose a focus', ZH: '选择学习方向' },
  focusWebSec: { ID: 'Web Security', EN: 'Web Security', ZH: 'Web 安全' },
  focusForensics: { ID: 'Forensik Digital', EN: 'Digital Forensics', ZH: '数字取证' },
  focusCrypto: { ID: 'Kriptografi', EN: 'Cryptography', ZH: '密码学' },
  focusNetworkSec: { ID: 'Keamanan Jaringan', EN: 'Network Security', ZH: '网络安全' },
  modulesCompleted: { ID: 'modul selesai', EN: 'modules complete', ZH: '个模块已完成' },
  moduleReading: { ID: 'BACA & TUNTASKAN', EN: 'READ & COMPLETE', ZH: '阅读并完成' },
  moduleCount: { ID: 'modul', EN: 'modules', ZH: '个模块' },
  moduleRead: { ID: 'Sudah dibaca', EN: 'Completed', ZH: '已完成' },
  readModule: { ID: 'Baca modul', EN: 'Read module', ZH: '阅读模块' },
  minutes: { ID: 'menit', EN: 'min', ZH: '分钟' },
  progressPendingSync: { ID: 'Progres tersimpan di perangkat. Coba sinkronkan kembali saat layanan tersedia.', EN: 'Progress is saved on this device. Try syncing again when the service is available.', ZH: '进度已保存在此设备上。服务恢复后请再次同步。' },
  retrySync: { ID: 'Coba sinkronkan progres', EN: 'Sync progress again', ZH: '再次同步进度' },
  syncingProgress: { ID: 'Memuat progres', EN: 'Loading progress', ZH: '正在加载进度' },
  learningObjective: { ID: 'Tujuan belajar', EN: 'Learning objective', ZH: '学习目标' },
  tryItSafely: { ID: 'Coba dengan aman', EN: 'Try it safely', ZH: '安全练习' },
  backToRoadmap: { ID: 'Kembali ke jalur belajar', EN: 'Back to learning paths', ZH: '返回学习路线' },
  moduleNotFound: { ID: 'Modul tidak ditemukan', EN: 'Module not found', ZH: '未找到模块' },
  focusModuleNumber: { ID: 'MODUL', EN: 'MODULE', ZH: '模块' },
  progressSavedLocally: { ID: 'Tersimpan di perangkat. Sinkronisasi menunggu layanan tersedia.', EN: 'Saved on this device. Sync is waiting for the service.', ZH: '已保存在此设备，等待服务恢复后同步。' },
  progressSaveFailed: { ID: 'Progres belum tersimpan. Coba lagi.', EN: 'Progress was not saved. Please try again.', ZH: '进度未能保存，请重试。' },
  savingProgress: { ID: 'Menyimpan progres…', EN: 'Saving progress…', ZH: '正在保存进度…' },
  markAsRead: { ID: 'Tandai sudah dibaca', EN: 'Mark as read', ZH: '标记为已读' },
  nextModule: { ID: 'MODUL BERIKUTNYA', EN: 'NEXT MODULE', ZH: '下一个模块' },
  homeLearningTitle: { ID: 'Mulai belajar keamanan siber', EN: 'Start learning cybersecurity', ZH: '开始学习网络安全' },
  homeLearningSubtitle: { ID: '4 fokus • masing-masing 10 modul', EN: '4 paths • 10 modules each', ZH: '4 个方向 • 每个 10 个模块' },
  homeLearningButton: { ID: 'Mulai belajar', EN: 'Learn now', ZH: '开始学习' },
  serviceUnavailable: { ID: 'Layanan belum merespons. Data lama tetap tersedia; coba lagi sebentar.', EN: 'The service did not respond. Existing data is still available; try again shortly.', ZH: '服务暂未响应。已有数据仍可查看，请稍后重试。' },
  errorMessage: { ID: 'Layanan belum merespons. Coba lagi sebentar.', EN: 'The service did not respond. Please try again shortly.', ZH: '服务暂未响应，请稍后重试。' },
};

export function translate(language: Language, key: string): string {
  return LEARNING_MESSAGES[key]?.[language] ?? MESSAGES[key]?.[language] ?? key;
}
