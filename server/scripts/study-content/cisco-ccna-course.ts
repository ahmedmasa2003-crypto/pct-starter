// Structured course for "Cisco Certified Network Associate (CCNA)".
// Videos: the official "Learn with Cisco" channel (Cisco Learning & Certifications,
// ids checked with YouTube oEmbed). Slides and questions are original: no real exam
// questions. The correct answer is written first; q() moves it to a varying position.
import { q, quiz, slide, slides, video, type CourseDef } from './course-types';

const EXAM = 'https://learningnetwork.cisco.com/s/ccna-exam-topics';
const CCNA = 'https://www.cisco.com/site/us/en/learn/training-certifications/certifications/ccna/index.html';

export const CISCO_CCNA_CERT_NAME = 'Cisco Certified Network Associate (CCNA)';

export const CISCO_CCNA_COURSE: CourseDef = {
  certName: CISCO_CCNA_CERT_NAME,
  chapters: [
    {
      title: ['Network fundamentals', 'أساسيات الشبكات'],
      lessons: [
        video(['How to use the CCNA blueprint', 'كيف تستخدم مخطط CCNA'], 'W0MGLKxHk9M', 3, EXAM),
        video(['Network fundamentals explained (part 1)', 'شرح أساسيات الشبكات (الجزء 1)'], 'u8AYAr0Fus8', 5, EXAM),
        video(['Network fundamentals: the basics of the CCNA', 'أساسيات الشبكات: قاعدة CCNA'], 'H9WVcbEVYSA', 5, EXAM),
        slides(['Network fundamentals: summary slides', 'أساسيات الشبكات: شرائح ملخصة'], [
          slide('Network components', 'مكوّنات الشبكة', 'Hosts send and receive data.\nSwitches connect devices inside a LAN.\nRouters connect different networks.\nFirewalls filter traffic.', 'الأجهزة المضيفة ترسل البيانات وتستقبلها.\nالمحوّلات (Switches) تربط الأجهزة داخل الشبكة المحلية.\nالموجّهات (Routers) تربط شبكات مختلفة.\nجدران الحماية تفلتر الحركة.'),
          slide('The TCP/IP and OSI models', 'نموذجا TCP/IP وOSI', 'Layers split a big job into small steps.\nOSI has 7 layers; TCP/IP has 4.\nEach layer adds its own header (encapsulation).', 'الطبقات تقسّم العمل الكبير إلى خطوات صغيرة.\nOSI فيه 7 طبقات وTCP/IP فيه 4.\nكل طبقة تضيف ترويستها (التغليف).'),
          slide('TCP and UDP', 'TCP وUDP', 'TCP: reliable, ordered, connection-based (web, email).\nUDP: fast, no guarantee (voice, video, DNS).\nPorts tell which application gets the data.', 'TCP: موثوق ومرتّب ويعتمد اتصالًا (الويب والبريد).\nUDP: سريع بلا ضمان (الصوت والفيديو وDNS).\nالمنافذ تحدد التطبيق الذي يتلقى البيانات.'),
          slide('IPv4 addressing and subnets', 'عنونة IPv4 والشبكات الفرعية', 'An IPv4 address has 32 bits, e.g. 192.168.1.10.\nThe subnet mask separates network and host parts.\nPrivate ranges: 10.x.x.x, 172.16–31.x.x, 192.168.x.x.', 'عنوان IPv4 مكوّن من 32 بتًا مثل 192.168.1.10.\nقناع الشبكة الفرعية يفصل جزأي الشبكة والمضيف.\nالنطاقات الخاصة: 10.x.x.x و172.16–31.x.x و192.168.x.x.'),
          slide('IPv6 and media', 'IPv6 والوسائط', 'IPv6 uses 128-bit addresses to solve address shortage.\nCopper cables, fibre and wireless carry the signal.\nFibre goes farther and resists interference.', 'IPv6 يستخدم عناوين 128 بتًا لحل نقص العناوين.\nالنحاس والألياف واللاسلكي تنقل الإشارة.\nالألياف تصل أبعد وتقاوم التداخل.'),
        ], EXAM),
        quiz(['Quiz: network fundamentals', 'اختبار: أساسيات الشبكات'], [
          q(['Which device connects different networks together?', 'أيّ جهاز يربط شبكات مختلفة معًا؟'], [['Router', 'الموجّه (Router)'], ['Switch', 'المحوّل (Switch)'], ['Cable', 'الكابل'], ['Hub', 'الموزّع (Hub)']], 0, ['Routers forward packets between networks.', 'الموجّهات تمرّر الحزم بين الشبكات.']),
          q(['Which transport protocol is connection-based and reliable?', 'أيّ بروتوكول نقل يعتمد اتصالًا وموثوق؟'], [['TCP', 'TCP'], ['UDP', 'UDP'], ['ICMP only', 'ICMP فقط'], ['ARP', 'ARP']], 0, ['TCP confirms delivery and order.', 'TCP يؤكد التسليم والترتيب.']),
          q(['How many bits are in an IPv4 address?', 'كم عدد البتات في عنوان IPv4؟'], [['32', '32'], ['48', '48'], ['64', '64'], ['128', '128']], 0, ['IPv4 = 32 bits. IPv6 = 128 bits.', 'IPv4 = ‏32 بتًا وIPv6 = ‏128 بتًا.']),
          q(['Which address is a private IPv4 address?', 'أيّ عنوان هو عنوان IPv4 خاص؟'], [['192.168.10.5', '192.168.10.5'], ['8.8.8.8', '8.8.8.8'], ['203.0.113.9', '203.0.113.9'], ['1.1.1.1', '1.1.1.1']], 0, ['192.168.0.0/16 is a private range.', 'النطاق 192.168.0.0/16 خاص.']),
          q(['Which layer of the OSI model is responsible for IP addressing and routing?', 'أيّ طبقة في نموذج OSI مسؤولة عن عنونة IP والتوجيه؟'], [['Network (layer 3)', 'طبقة الشبكة (3)'], ['Physical (layer 1)', 'الطبقة الفيزيائية (1)'], ['Session (layer 5)', 'طبقة الجلسة (5)'], ['Application (layer 7)', 'طبقة التطبيق (7)']], 0, ['Layer 3 handles logical addressing and routing.', 'الطبقة 3 تتولى العنونة المنطقية والتوجيه.']),
        ], EXAM),
      ],
    },
    {
      title: ['Network access', 'الوصول إلى الشبكة'],
      lessons: [
        video(['Get hands-on with network access', 'تطبيق عملي على الوصول إلى الشبكة'], 'DIuvWl7LWuM', 5, EXAM),
        slides(['Network access: summary slides', 'الوصول إلى الشبكة: شرائح ملخصة'], [
          slide('VLANs', 'الشبكات المحلية الافتراضية (VLAN)', 'A VLAN splits one switch into separate broadcast domains.\nPorts are assigned to a VLAN.\nDevices in different VLANs need a router to talk.', 'الـ VLAN تقسّم محوّلًا واحدًا إلى نطاقات بث منفصلة.\nتُسند المنافذ إلى VLAN.\nالأجهزة في VLAN مختلفة تحتاج موجّهًا للتواصل.'),
          slide('Trunks and 802.1Q', 'الوصلات الجذعية و802.1Q', 'A trunk carries several VLANs on one link.\n802.1Q adds a VLAN tag to frames.\nThe native VLAN is the untagged one.', 'الوصلة الجذعية تنقل عدة VLAN عبر وصلة واحدة.\nالمعيار 802.1Q يضيف وسم VLAN للإطارات.\nالـ Native VLAN هي غير الموسومة.'),
          slide('Spanning Tree Protocol', 'بروتوكول Spanning Tree', 'STP blocks redundant paths to stop switching loops.\nA root bridge is elected.\nRapid PVST+ converges faster.', 'STP يحجب المسارات الزائدة لمنع حلقات التحويل.\nيُنتخب جسر جذر (Root Bridge).\nRapid PVST+ يتقارب أسرع.'),
          slide('EtherChannel and discovery', 'EtherChannel والاكتشاف', 'EtherChannel bundles links into one logical link.\nIt adds bandwidth and redundancy.\nLLDP and CDP discover neighbouring devices.', 'EtherChannel يجمع وصلات في وصلة منطقية واحدة.\nيزيد السعة ويوفّر احتياطًا.\nبروتوكولا LLDP وCDP يكتشفان الأجهزة المجاورة.'),
          slide('Wireless LANs', 'الشبكات اللاسلكية', 'Access points connect wireless clients.\nA controller can manage many APs.\nUse WPA2/WPA3 for security.', 'نقاط الوصول تربط العملاء اللاسلكيين.\nيمكن لمتحكّم إدارة نقاط وصول كثيرة.\nاستخدم WPA2/WPA3 للأمان.'),
        ], EXAM),
        quiz(['Quiz: network access', 'اختبار: الوصول إلى الشبكة'], [
          q(['What does a VLAN do?', 'ماذا تفعل الـ VLAN؟'], [['Splits a switch into separate broadcast domains', 'تقسّم المحوّل إلى نطاقات بث منفصلة'], ['Encrypts all traffic', 'تشفّر كل الحركة'], ['Assigns IP addresses', 'تسند عناوين IP'], ['Replaces routers', 'تحل محل الموجّهات']], 0, ['VLANs separate traffic at layer 2.', 'الـ VLAN تفصل الحركة في الطبقة 2.']),
          q(['Which protocol prevents switching loops?', 'أيّ بروتوكول يمنع حلقات التحويل؟'], [['Spanning Tree Protocol', 'Spanning Tree Protocol'], ['DHCP', 'DHCP'], ['NTP', 'NTP'], ['SNMP', 'SNMP']], 0, ['STP blocks redundant paths.', 'STP يحجب المسارات الزائدة.']),
          q(['A link that carries several VLANs is called a…', 'الوصلة التي تنقل عدة VLAN تسمى…'], [['Trunk', 'وصلة جذعية (Trunk)'], ['Access port', 'منفذ وصول'], ['Loopback', 'Loopback'], ['Console line', 'خط وحدة التحكم']], 0, ['Trunks carry tagged frames for many VLANs.', 'الوصلات الجذعية تنقل إطارات موسومة لعدة VLAN.']),
          q(['EtherChannel is used to…', 'يُستخدم EtherChannel من أجل…'], [['Bundle several links into one logical link', 'تجميع عدة وصلات في وصلة منطقية واحدة'], ['Create VLAN names', 'إنشاء أسماء VLAN'], ['Translate IP addresses', 'ترجمة عناوين IP'], ['Block all ports', 'حجب كل المنافذ']], 0, ['It adds bandwidth and redundancy.', 'يزيد السعة ويوفّر احتياطًا.']),
          q(['Which wireless security standard is the strongest of these?', 'أيّ معيار أمان لاسلكي هو الأقوى بينها؟'], [['WPA3', 'WPA3'], ['WEP', 'WEP'], ['Open (no security)', 'مفتوح (بلا أمان)'], ['WPA (original)', 'WPA (الأصلي)']], 0, ['WPA3 is the newest and strongest.', 'WPA3 الأحدث والأقوى.']),
        ], EXAM),
      ],
    },
    {
      title: ['IP connectivity', 'اتصال IP'],
      lessons: [
        video(['The fundamentals of IP connectivity', 'أساسيات اتصال IP'], 'HKbHewtX7vI', 5, EXAM),
        video(['CCNA v2.0 exam deep dive: IP routing', 'تعمّق في اختبار CCNA v2.0: توجيه IP'], '6KtN24PSiLk', 62, EXAM),
        slides(['IP connectivity: summary slides', 'اتصال IP: شرائح ملخصة'], [
          slide('The routing table', 'جدول التوجيه', 'A router looks for the best matching route.\nThe longest prefix match wins.\nA default route (0.0.0.0/0) catches everything else.', 'يبحث الموجّه عن أفضل مسار مطابق.\nتفوز أطول بادئة مطابقة.\nالمسار الافتراضي (0.0.0.0/0) يلتقط كل ما عداه.'),
          slide('Static routes', 'المسارات الساكنة', 'You configure them by hand.\nSimple and predictable for small networks.\nThey do not adapt if a link fails (unless floating).', 'تُضبط يدويًا.\nبسيطة ويمكن توقعها في الشبكات الصغيرة.\nلا تتكيّف عند تعطل وصلة (إلا العائمة).'),
          slide('OSPF', 'بروتوكول OSPF', 'A link-state routing protocol.\nRouters share their links and build the same map.\nAreas keep the network scalable; area 0 is the backbone.', 'بروتوكول توجيه حالة الوصلة.\nتتشارك الموجّهات وصلاتها وتبني الخريطة نفسها.\nالمناطق تُبقي الشبكة قابلة للتوسع، والمنطقة 0 هي العمود الفقري.'),
          slide('Administrative distance', 'المسافة الإدارية', 'Trust level of a route source (lower is better).\nConnected 0, static 1, OSPF 110.\nUsed when two protocols offer the same prefix.', 'مستوى الثقة بمصدر المسار (الأقل أفضل).\nمتصل 0 وساكن 1 وOSPF ‏110.\nتُستخدم عند عرض بروتوكولين للبادئة نفسها.'),
          slide('First-hop redundancy', 'احتياط العبّارة الأولى', 'Hosts use a default gateway.\nFHRP (like HSRP) gives two routers one virtual gateway.\nIf one fails, the other takes over.', 'المضيفات تستخدم بوابة افتراضية.\nبروتوكولات FHRP (مثل HSRP) تعطي موجّهين بوابة افتراضية واحدة.\nإذا تعطل أحدهما يتولى الآخر.'),
        ], EXAM),
        quiz(['Quiz: IP connectivity', 'اختبار: اتصال IP'], [
          q(['A router has routes to 10.0.0.0/8 and 10.1.1.0/24. A packet goes to 10.1.1.5. Which route is used?', 'لدى موجّه مسارات إلى 10.0.0.0/8 و10.1.1.0/24. حزمة متجهة إلى 10.1.1.5. أيّ مسار يُستخدم؟'], [['10.1.1.0/24 (longest prefix)', '10.1.1.0/24 (أطول بادئة)'], ['10.0.0.0/8', '10.0.0.0/8'], ['Neither', 'لا أحدهما'], ['Both at once', 'كلاهما معًا']], 0, ['The most specific (longest) match wins.', 'تفوز المطابقة الأكثر تحديدًا (الأطول).']),
          q(['Which type of routing protocol is OSPF?', 'ما نوع بروتوكول التوجيه OSPF؟'], [['Link-state', 'حالة الوصلة'], ['Distance-vector only', 'متجه المسافة فقط'], ['Static', 'ساكن'], ['Layer 2 protocol', 'بروتوكول طبقة 2']], 0, ['OSPF is a link-state protocol.', 'OSPF بروتوكول حالة وصلة.']),
          q(['What does the default route 0.0.0.0/0 match?', 'ماذا يطابق المسار الافتراضي 0.0.0.0/0؟'], [['Any destination without a more specific route', 'أي وجهة بلا مسار أكثر تحديدًا'], ['Only the router itself', 'الموجّه نفسه فقط'], ['Only private addresses', 'العناوين الخاصة فقط'], ['Nothing', 'لا شيء']], 0, ['It is the last-resort route.', 'هو مسار الملاذ الأخير.']),
          q(['Which administrative distance is the most trusted?', 'أيّ مسافة إدارية هي الأكثر موثوقية؟'], [['Directly connected (0)', 'متصل مباشرةً (0)'], ['OSPF (110)', 'OSPF (110)'], ['Static (1)', 'ساكن (1)'], ['All are equal', 'كلها متساوية']], 0, ['Lower distance means more trusted.', 'المسافة الأقل تعني ثقة أكبر.']),
          q(['What is the goal of a first-hop redundancy protocol?', 'ما هدف بروتوكول احتياط العبّارة الأولى؟'], [['Keep the default gateway available if a router fails', 'إبقاء البوابة الافتراضية متاحة إذا تعطل موجّه'], ['Encrypt user traffic', 'تشفير حركة المستخدمين'], ['Assign VLANs', 'إسناد VLAN'], ['Block broadcasts', 'حجب البث']], 0, ['Hosts keep one virtual gateway address.', 'تحتفظ المضيفات بعنوان بوابة افتراضي واحد.']),
        ], EXAM),
      ],
    },
    {
      title: ['IP services', 'خدمات IP'],
      lessons: [
        video(['What is IP services all about?', 'ما هي خدمات IP؟'], 'VP5DEfg4atU', 8, EXAM),
        slides(['IP services: summary slides', 'خدمات IP: شرائح ملخصة'], [
          slide('DHCP', 'خدمة DHCP', 'Gives hosts an IP address, mask, gateway and DNS automatically.\nThe process is Discover, Offer, Request, Acknowledge.\nA relay forwards requests to a server on another subnet.', 'تعطي المضيفات عنوان IP وقناعًا وبوابة وDNS تلقائيًا.\nالعملية: اكتشاف، عرض، طلب، إقرار.\nالمرحّل يحوّل الطلبات إلى خادم في شبكة فرعية أخرى.'),
          slide('DNS', 'خدمة DNS', 'Turns names (www.example.com) into IP addresses.\nHosts ask a DNS server.\nWithout DNS you would have to remember addresses.', 'تحوّل الأسماء (www.example.com) إلى عناوين IP.\nتسأل المضيفات خادم DNS.\nبدونها عليك حفظ العناوين.'),
          slide('NAT', 'ترجمة العناوين NAT', 'Translates private addresses to public ones.\nPAT (overload) lets many hosts share one public address.\nIt saves public IPv4 addresses.', 'تترجم العناوين الخاصة إلى عامة.\nPAT (Overload) يسمح لمضيفات كثيرة بمشاركة عنوان عام واحد.\nتوفّر عناوين IPv4 العامة.'),
          slide('NTP, syslog and SNMP', 'NTP وsyslog وSNMP', 'NTP keeps device clocks in sync.\nSyslog collects log messages.\nSNMP monitors and manages devices.', 'NTP يزامن ساعات الأجهزة.\nSyslog يجمع رسائل السجل.\nSNMP يراقب الأجهزة ويديرها.'),
          slide('QoS', 'جودة الخدمة QoS', 'Marks and prioritises traffic.\nVoice and video need low delay.\nQueues decide what is sent first when links are busy.', 'تعلّم الحركة وتعطيها أولوية.\nالصوت والفيديو يحتاجان تأخيرًا قليلًا.\nالطوابير تقرر ما يُرسل أولًا عند ازدحام الوصلات.'),
        ], EXAM),
        quiz(['Quiz: IP services', 'اختبار: خدمات IP'], [
          q(['Which service gives hosts an IP address automatically?', 'أيّ خدمة تعطي المضيفات عنوان IP تلقائيًا؟'], [['DHCP', 'DHCP'], ['DNS', 'DNS'], ['NTP', 'NTP'], ['SNMP', 'SNMP']], 0, ['DHCP leases addresses.', 'DHCP يؤجّر العناوين.']),
          q(['What does DNS do?', 'ماذا تفعل DNS؟'], [['Translates names to IP addresses', 'تترجم الأسماء إلى عناوين IP'], ['Encrypts packets', 'تشفّر الحزم'], ['Blocks ports', 'تحجب المنافذ'], ['Assigns VLANs', 'تسند VLAN']], 0, ['DNS resolves names.', 'DNS تحلّ الأسماء.']),
          q(['Which feature lets many private hosts share one public IP address?', 'أيّ ميزة تتيح لمضيفات خاصة كثيرة مشاركة عنوان IP عام واحد؟'], [['PAT (NAT overload)', 'PAT (NAT Overload)'], ['STP', 'STP'], ['OSPF', 'OSPF'], ['CDP', 'CDP']], 0, ['PAT uses port numbers to tell sessions apart.', 'يستخدم PAT أرقام المنافذ للتمييز بين الجلسات.']),
          q(['Why is NTP important for logs?', 'لماذا NTP مهم للسجلات؟'], [['It keeps timestamps consistent across devices', 'يُبقي الطوابع الزمنية متسقة عبر الأجهزة'], ['It encrypts the logs', 'يشفّر السجلات'], ['It deletes old logs', 'يحذف السجلات القديمة'], ['It assigns addresses', 'يسند العناوين']], 0, ['Matching clocks make events easy to correlate.', 'تطابق الساعات يسهّل ربط الأحداث.']),
          q(['Which traffic usually needs QoS priority?', 'أيّ حركة تحتاج عادةً أولوية QoS؟'], [['Voice and video calls', 'مكالمات الصوت والفيديو'], ['Large file backups', 'نسخ الملفات الكبيرة الاحتياطية'], ['Software updates', 'تحديثات البرمجيات'], ['Print jobs', 'مهام الطباعة']], 0, ['Real-time traffic is delay-sensitive.', 'الحركة الفورية حساسة للتأخير.']),
        ], EXAM),
      ],
    },
    {
      title: ['Security fundamentals', 'أساسيات الأمن'],
      lessons: [
        video(['The importance of security fundamentals', 'أهمية أساسيات الأمن'], 'FXj7VdQiils', 6, EXAM),
        video(['CCNA v2.0 exam deep dive: network services and security', 'تعمّق في CCNA v2.0: خدمات الشبكة والأمن'], 'N8sLt1YjhNA', 77, EXAM),
        slides(['Security fundamentals: summary slides', 'أساسيات الأمن: شرائح ملخصة'], [
          slide('Threats and the CIA triad', 'التهديدات وثالوث CIA', 'Confidentiality: only the right people see data.\nIntegrity: data is not changed.\nAvailability: services stay up.', 'السرية: الأشخاص المخوّلون فقط يرون البيانات.\nالسلامة: لا تتغير البيانات.\nالتوافر: تبقى الخدمات تعمل.'),
          slide('Access control lists', 'قوائم التحكم بالوصول ACL', 'ACLs permit or deny traffic by rules, top to bottom.\nThe first match wins; an implicit deny ends the list.\nPlace standard ACLs near the destination, extended near the source.', 'ACL تسمح بالحركة أو تمنعها وفق قواعد من الأعلى للأسفل.\nتفوز أول مطابقة وينتهي الأمر بمنع ضمني.\nضع ACL القياسية قرب الوجهة والموسّعة قرب المصدر.'),
          slide('Switch port security', 'أمان منافذ المحوّل', 'Limit which MAC addresses can use a port.\nShut down the port on violation.\nDisable unused ports.', 'حدّد عناوين MAC المسموح لها باستخدام المنفذ.\nأغلق المنفذ عند المخالفة.\nعطّل المنافذ غير المستخدمة.'),
          slide('AAA and passwords', 'AAA وكلمات المرور', 'Authentication: who are you?\nAuthorization: what may you do?\nAccounting: what did you do?\nUse strong passwords and SSH, not Telnet.', 'المصادقة: من أنت؟\nالتفويض: ماذا يحق لك؟\nالمحاسبة: ماذا فعلت؟\nاستخدم كلمات مرور قوية وSSH بدل Telnet.'),
          slide('VPNs and wireless security', 'VPN وأمان اللاسلكي', 'A VPN encrypts traffic across the internet.\nSite-to-site connects offices; remote-access connects a user.\nUse WPA2/WPA3 with strong keys on Wi-Fi.', 'الـ VPN تشفّر الحركة عبر الإنترنت.\nموقع-لموقع يربط المكاتب والوصول عن بُعد يربط مستخدمًا.\nاستخدم WPA2/WPA3 بمفاتيح قوية في Wi-Fi.'),
        ], EXAM),
        quiz(['Quiz: security fundamentals', 'اختبار: أساسيات الأمن'], [
          q(['In an ACL, what happens when a packet matches a rule?', 'في ACL، ماذا يحدث عندما تطابق حزمة قاعدة؟'], [['The rule is applied and processing stops', 'تُطبَّق القاعدة ويتوقف الفحص'], ['All rules are applied', 'تُطبَّق كل القواعد'], ['The ACL is deleted', 'تُحذف الـ ACL'], ['The packet is delayed', 'تتأخر الحزمة']], 0, ['The first matching line wins.', 'أول سطر مطابق هو الذي يُطبَّق.']),
          q(['Which AAA function answers "what are you allowed to do?"', 'أيّ وظيفة من AAA تجيب عن "ما المسموح لك فعله؟"'], [['Authorization', 'التفويض'], ['Authentication', 'المصادقة'], ['Accounting', 'المحاسبة'], ['Addressing', 'العنونة']], 0, ['Authorization sets permissions.', 'التفويض يحدد الصلاحيات.']),
          q(['Which remote-management protocol is encrypted?', 'أيّ بروتوكول إدارة عن بُعد مشفّر؟'], [['SSH', 'SSH'], ['Telnet', 'Telnet'], ['HTTP', 'HTTP'], ['FTP', 'FTP']], 0, ['SSH encrypts the session; Telnet does not.', 'SSH يشفّر الجلسة بينما Telnet لا يفعل.']),
          q(['What does port security on a switch mainly control?', 'ماذا يتحكم أمان المنافذ في المحوّل أساسًا؟'], [['Which MAC addresses may use a port', 'عناوين MAC المسموح لها باستخدام المنفذ'], ['The routing table', 'جدول التوجيه'], ['DNS names', 'أسماء DNS'], ['Cable length', 'طول الكابل']], 0, ['It limits and learns allowed MACs.', 'يحدّد عناوين MAC المسموحة ويتعلمها.']),
          q(['Which concept means "only authorised people can read the data"?', 'أيّ مفهوم يعني "الأشخاص المخوّلون فقط يقرؤون البيانات"؟'], [['Confidentiality', 'السرية'], ['Integrity', 'السلامة'], ['Availability', 'التوافر'], ['Redundancy', 'الاحتياط']], 0, ['Confidentiality protects secrecy.', 'السرية تحمي الخصوصية.']),
        ], EXAM),
      ],
    },
    {
      title: ['Automation, AI and troubleshooting', 'الأتمتة والذكاء الاصطناعي واستكشاف الأخطاء'],
      lessons: [
        video(['What is possible with automation and programmability', 'ما الممكن مع الأتمتة والبرمجة'], 'cQm0vnaLRqE', 9, CCNA),
        video(['The CCNA AI domain: what you need to know', 'نطاق الذكاء الاصطناعي في CCNA: ما تحتاج معرفته'], 'FWR9lo3VMUs', 9, CCNA),
        video(['Troubleshooting takes over CCNA domain 1', 'استكشاف الأخطاء يتصدر نطاق CCNA الأول'], 'x73FXTqxpTQ', 6, EXAM),
        slides(['Automation, AI and troubleshooting: summary slides', 'الأتمتة والذكاء الاصطناعي واستكشاف الأخطاء: شرائح ملخصة'], [
          slide('Why automate?', 'لماذا الأتمتة؟', 'Manual changes are slow and error-prone.\nScripts and tools repeat tasks the same way every time.\nAutomation scales to hundreds of devices.', 'التغييرات اليدوية بطيئة وعرضة للخطأ.\nالسكربتات والأدوات تكرر المهام بالطريقة نفسها كل مرة.\nالأتمتة تتوسع لمئات الأجهزة.'),
          slide('Controllers and SDN', 'المتحكمات وSDN', 'A controller manages many devices from one place.\nControl plane decides; data plane forwards.\nNorthbound APIs talk to apps; southbound to devices.', 'المتحكم يدير أجهزة كثيرة من مكان واحد.\nمستوى التحكم يقرر ومستوى البيانات يمرّر.\nواجهات Northbound للتطبيقات وSouthbound للأجهزة.'),
          slide('REST APIs and JSON', 'واجهات REST وJSON', 'REST uses HTTP methods: GET reads, POST creates, PUT updates, DELETE removes.\nJSON stores data as key-value pairs.\nStatus code 200 means success; 404 means not found.', 'REST تستخدم طرق HTTP: GET للقراءة وPOST للإنشاء وPUT للتحديث وDELETE للحذف.\nJSON يخزّن البيانات كأزواج مفتاح-قيمة.\nالرمز 200 يعني نجاحًا و404 يعني غير موجود.'),
          slide('Configuration management and AI', 'إدارة الإعدادات والذكاء الاصطناعي', 'Tools like Ansible keep configurations consistent.\nAI helps spot anomalies and predict failures.\nHumans still check the results.', 'أدوات مثل Ansible تُبقي الإعدادات متسقة.\nالذكاء الاصطناعي يساعد في كشف الشذوذ والتنبؤ بالأعطال.\nيبقى الإنسان هو من يراجع النتائج.'),
          slide('Troubleshooting method', 'منهجية استكشاف الأخطاء', 'Work from layer 1 upward: cable, link, IP, then application.\nUse ping, traceroute and show commands.\nChange one thing at a time and write it down.', 'اعمل من الطبقة 1 صعودًا: الكابل ثم الوصلة ثم IP ثم التطبيق.\nاستخدم ping وtraceroute وأوامر show.\nغيّر شيئًا واحدًا كل مرة ودوّنه.'),
        ], CCNA),
        quiz(['Quiz: automation, AI and troubleshooting', 'اختبار: الأتمتة والذكاء الاصطناعي واستكشاف الأخطاء'], [
          q(['Which HTTP method is normally used to read data from a REST API?', 'أيّ طريقة HTTP تُستخدم عادةً لقراءة البيانات من واجهة REST؟'], [['GET', 'GET'], ['DELETE', 'DELETE'], ['PUT', 'PUT'], ['POST', 'POST']], 0, ['GET retrieves a resource.', 'GET يجلب موردًا.']),
          q(['JSON stores data as…', 'يخزّن JSON البيانات على شكل…'], [['Key-value pairs', 'أزواج مفتاح-قيمة'], ['Binary pictures', 'صور ثنائية'], ['Voice recordings', 'تسجيلات صوتية'], ['Routing tables only', 'جداول توجيه فقط']], 0, ['JSON is text made of keys and values.', 'JSON نص مكوّن من مفاتيح وقيم.']),
          q(['What is a main benefit of network automation?', 'ما الفائدة الرئيسية لأتمتة الشبكات؟'], [['Consistent, repeatable changes at scale', 'تغييرات متسقة وقابلة للتكرار بحجم كبير'], ['Slower deployments', 'نشر أبطأ'], ['More manual typing', 'كتابة يدوية أكثر'], ['No need for planning', 'لا حاجة للتخطيط']], 0, ['Automation reduces mistakes and saves time.', 'الأتمتة تقلل الأخطاء وتوفر الوقت.']),
          q(['In a software-defined network, which plane makes forwarding decisions?', 'في الشبكة المعرّفة بالبرمجيات، أيّ مستوى يتخذ قرارات التمرير؟'], [['Control plane', 'مستوى التحكم'], ['Data plane', 'مستوى البيانات'], ['Power plane', 'مستوى الطاقة'], ['Display plane', 'مستوى العرض']], 0, ['The control plane decides; the data plane forwards.', 'مستوى التحكم يقرر ومستوى البيانات يمرّر.']),
          q(['A user cannot reach any website. Where should layered troubleshooting usually start?', 'مستخدم لا يستطيع الوصول إلى أي موقع. من أين يبدأ استكشاف الأخطاء الطبقي عادةً؟'], [['Check the physical link and IP settings first', 'فحص الوصلة الفيزيائية وإعدادات IP أولًا'], ['Rewrite the web server', 'إعادة كتابة خادم الويب'], ['Replace the whole network', 'استبدال الشبكة كلها'], ['Reset every password', 'إعادة تعيين كل كلمات المرور']], 0, ['Start low (cable, link, IP) and move up.', 'ابدأ من الأسفل (الكابل والوصلة وIP) ثم اصعد.']),
        ], CCNA),
      ],
    },
  ],
};
