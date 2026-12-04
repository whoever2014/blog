// 自我介绍页的地图数据，数组顺序就是键盘左右切换的顺序
// country 要和 world-atlas 里的英文国名一致（如 "China"、"United States of America"、"Belgium"）
// region 显示在点开地点后的对话框里

export type Place = {
  name: string;
  country: string;
  lat: number;
  lon: number;
  region: string;
  note?: string;
  label?: "top" | "bottom"; // 地名放在点的上方还是下方，默认下方，和旁边的地名挤了就换
  story?: string; // 点开后在地图下面一个字一个字打出来，\n 换行
};

export const REGIONS = ["中国", "北美", "欧洲", "其他"];

export const PLACES: Place[] = [
  {
    name: "济南",
    country: "China",
    lat: 36.65,
    lon: 117.12,
    region: "中国",
    story:
      "Qilin于1996年出生于山东济南。他有幸未生过大病，学习成绩还不错，顺利完成小学、初中、高中学业。因兴趣开始学习化学竞赛，参加了第27届CChO并获得金牌，以一个很有面子的方式完成了18岁前的人生。",
  },
  {
    name: "北京",
    country: "China",
    lat: 39.9,
    lon: 116.4,
    region: "中国",
    story:
      "Qilin于2014年保送进入北京大学化学与分子工程学院，2015年转入北京大学信息科学技术学院微电子专业学习半导体，有幸于2019年毕业，获得理学学士学位。这几年里，他积累了扎实的半导体知识。受中美关系和疫情的影响，他不幸没有获得美国签证。故毕业以后，他先在北京从事了一年存内计算相关的工作。没有挣到钱。",
  },
  {
    name: "日本",
    country: "Japan",
    lat: 36.2,
    lon: 138.25,
    region: "亚洲",
    story:
      "2018年，Qilin第一次出国旅游，和挚友一起游历了京都、大阪、北海道、东京，拍到了微信头像以及微信封面。最喜欢北海道。",
  },
  {
    name: "Leuven",
    country: "Belgium",
    lat: 50.88,
    lon: 4.7,
    region: "欧洲",
    story:
      "Qilin于2020年来到比利时的KU Leuven学习，在Marian组参与了一块存内计算芯片的制作。2021年，他获得了美国签证，便决定前往美国攻读博士学位。2023年，他远程完成了硕士课程，获得硕士学位。从此，他的名字前面可以加上“Ir.”。没有挣到钱。",
  },
  {
    name: "Durham",
    country: "United States of America",
    lat: 35.99,
    lon: -78.9,
    region: "北美",
    label: "top",
    story:
      "Qilin于2021年来到Duke学习，师从Hai Helen Li教授，方向是非易失存储器以及人工智能计算架构。2023年12月，由于Duke的政策，他也拿到了一个ECE的硕士学位。2024年，他通过答辩，获得博士学位。从此，他的名字前面又可以加上“Dr.”。挣到了一点钱。",
  },
  {
    name: "Silicon Valley",
    country: "United States of America",
    lat: 37.39,
    lon: -122.03,
    region: "北美",
    story:
      "Qilin于2024年来到硅谷，成为一名芯片设计工程师，从事人工智能芯片设计。日常交流中，“Dr.”和“Ir.”一般都不加，并且日常工作用到的知识与半导体基本无关。有幸挣到了钱。",
  },
];
