import type { RankingGroup } from './feed-ranking-config';

// Nhóm + nhãn tiếng Việt + khoảng hợp lệ của từng hệ số xếp hạng Dòng tin (màn Cấu hình hệ thống).
const ratio = { min: 0, max: 1 };
const boost = { min: 1, max: 5 };
const days = { min: 1, max: 365, integer: true };
const hours = { min: 1, max: 72 };

export const FEED_RANKING_GROUPS: RankingGroup[] = [
  {
    title: 'Bài đã xem',
    fields: [
      {
        path: 'seen.penalty',
        label: 'Mức hạ ngay sau khi xem',
        hint: '0.85 = bài vừa xem còn 15% điểm',
        ...ratio,
      },
      {
        path: 'seen.halfLifeHours',
        label: 'Thời gian hồi (giờ)',
        hint: 'Càng lớn bài đã xem càng lâu mới lên lại',
        min: 0.1,
        max: 720,
      },
      {
        path: 'seen.repeatDecay',
        label: 'Hạ thêm mỗi lần xem lại',
        hint: '0.85 = mỗi lần xem lại còn 85%, tính tối đa 4 lần',
        min: 0.1,
        max: 1,
      },
      {
        path: 'seen.floor',
        label: 'Mức thấp nhất',
        hint: 'Bài đã xem không bao giờ dưới mức này',
        ...ratio,
      },
      {
        path: 'seen.resurfaceAt',
        label: 'Tương tác mới để nổi lại',
        hint: 'Đủ số tym/bình luận mới này thì bỏ hết phần hạ',
        min: 1,
        max: 1000,
        integer: true,
      },
    ],
  },
  {
    title: 'Xáo nhẹ & đa dạng',
    fields: [
      {
        path: 'engagement.logScale',
        label: 'Sức nặng của tym/bình luận',
        hint: 'Nén theo log: càng lớn, bài nhiều tương tác càng dễ đứng trên (3 = bài 270 tym hơn bài mới ~18 lần)',
        min: 0.5,
        max: 50,
      },
      {
        path: 'jitter',
        label: 'Biên xáo nhẹ',
        hint: '0.15 = mỗi lần tải lại điểm lệch tối đa ±15%',
        min: 0,
        max: 0.5,
      },
      {
        path: 'diversity.maxSameAuthorRun',
        label: 'Tối đa bài liền nhau cùng người đăng',
        hint: 'Bài thứ tiếp theo bị đẩy xuống',
        min: 1,
        max: 50,
        integer: true,
      },
      {
        path: 'diversity.maxSameTopicRun',
        label: 'Tối đa bài liền nhau cùng chủ đề',
        hint: 'Bài thứ tiếp theo bị đẩy xuống',
        min: 1,
        max: 50,
        integer: true,
      },
    ],
  },
  {
    title: 'Bài đang sôi nổi',
    fields: [
      {
        path: 'hot.weight',
        label: 'Trọng số sôi nổi',
        hint: 'Hệ số = 1 + trọng số × ln(1 + tương tác gần đây)',
        min: 0,
        max: 5,
      },
      {
        path: 'hot.windowHours',
        label: 'Khoảng tính sôi nổi (giờ)',
        hint: 'Chỉ đếm tương tác trong chừng này giờ',
        ...hours,
      },
      {
        path: 'hot.commentWeight',
        label: 'Bình luận bằng mấy tym',
        hint: '2 = 1 bình luận tính bằng 2 tym',
        min: 0,
        max: 10,
      },
    ],
  },
  {
    title: 'Người đăng',
    fields: [
      {
        path: 'author.trusting',
        label: 'Người xem tin tưởng người đăng',
        hint: 'Nhân điểm',
        ...boost,
      },
      {
        path: 'author.acquaintance',
        label: 'Người quen',
        hint: 'Nhân điểm; có cả tin tưởng thì lấy mức lớn hơn',
        ...boost,
      },
      {
        path: 'author.frequent',
        label: 'Hay tương tác với người đăng',
        hint: 'Nhân thêm khi đủ số lần bên dưới',
        ...boost,
      },
      {
        path: 'author.frequentMin',
        label: 'Số lần tương tác để tính "hay"',
        hint: 'Tym + bình luận vào bài người đăng',
        min: 1,
        max: 100,
        integer: true,
      },
      {
        path: 'author.cap',
        label: 'Trần ưu tiên người đăng',
        hint: 'Tổng các mức nhân không vượt quá',
        min: 1,
        max: 10,
      },
      {
        path: 'author.hiddenPenalty',
        label: 'Đã ẩn bài của người đăng',
        hint: '0.5 = còn nửa điểm',
        ...ratio,
      },
      {
        path: 'author.lookbackDays',
        label: 'Xét lịch sử (ngày)',
        hint: 'Tương tác và bài đã ẩn trong chừng này ngày',
        ...days,
      },
    ],
  },
  {
    title: 'Khẩn cấp & chủ đề quan tâm',
    fields: [
      {
        path: 'emergency.multiplier',
        label: 'Nhân điểm tin khẩn cấp',
        hint: 'Chủ đề khẩn cấp, cháy nổ, tai nạn, mất điện…',
        min: 1,
        max: 10,
      },
      {
        path: 'emergency.windowHours',
        label: 'Ưu tiên khẩn cấp trong (giờ)',
        hint: 'Tính từ lúc đăng',
        ...hours,
      },
      {
        path: 'topic.weight',
        label: 'Trọng số chủ đề quan tâm',
        hint: 'Hệ số = 1 + trọng số × tỷ lệ tương tác vào chủ đề',
        min: 0,
        max: 5,
      },
      {
        path: 'topic.lookbackDays',
        label: 'Xét sở thích chủ đề (ngày)',
        hint: 'Tương tác trong chừng này ngày',
        ...days,
      },
    ],
  },
  {
    title: 'Suất bài mới',
    fields: [
      {
        path: 'exploration.every',
        label: 'Cứ mỗi bao nhiêu vị trí',
        hint: '8 = vị trí 8, 16, … dành cho bài mới; 0 = tắt',
        min: 0,
        max: 100,
        integer: true,
      },
      {
        path: 'exploration.maxAgeHours',
        label: 'Bài đăng chưa quá (giờ)',
        hint: 'Tối đa 6 giờ',
        min: 0.5,
        max: 6,
      },
      {
        path: 'exploration.maxInteractions',
        label: 'Ít hơn số tương tác',
        hint: 'Tym + bình luận',
        min: 0,
        max: 1000,
        integer: true,
      },
    ],
  },
];

export const FEED_RANKING_FIELDS = FEED_RANKING_GROUPS.flatMap((group) => group.fields);
