/* CCNA 200-301 (v1.1) Exam Question Bank, Flashcards & Study Resource Map */
import { CCNA_QUESTIONS_EXTRA } from './questions-extra.js';

export const CCNA_DOMAINS = [
  {
    id: 'fundamentals',
    name: 'Network Fundamentals',
    weight: 20,
    summary: 'OSI & TCP/IP models, cabling, switching basics, IPv4/IPv6 addressing, TCP vs UDP, and wireless fundamentals.'
  },
  {
    id: 'access',
    name: 'Network Access',
    weight: 20,
    summary: 'VLANs, 802.1Q trunking, DTP, STP/RSTP root election and port roles, EtherChannel, CDP/LLDP, and Cisco WLC/AP architectures.'
  },
  {
    id: 'connectivity',
    name: 'IP Connectivity',
    weight: 25,
    summary: 'Routing table longest-prefix match, Administrative Distance, static & floating static routes, OSPFv2, FHRP (HSRP), and IPv6 routing.'
  },
  {
    id: 'services',
    name: 'IP Services',
    weight: 10,
    summary: 'NAT/PAT translations, DHCP & relay agents, NTP, DNS, SNMPv3, Syslog severities, QoS (DSCP/CoS), and SSH.'
  },
  {
    id: 'security',
    name: 'Security Fundamentals',
    weight: 15,
    summary: 'Standard & Extended ACLs, Port Security, DHCP Snooping, Dynamic ARP Inspection, AAA (TACACS+/RADIUS), WPA3, and IPsec VPNs.'
  },
  {
    id: 'automation',
    name: 'Automation and Programmability',
    weight: 10,
    summary: 'SDN planes, Cisco Catalyst Center (DNA Center), REST APIs & CRUD verbs, JSON syntax, and Ansible, Puppet, and Chef.'
  }
];

export const DIFFICULTY_LEVELS = [
  { id: 'basic', label: 'Basic', description: 'Core definitions, OSI layers, default timers, port numbers, and foundational syntax.' },
  { id: 'intermediate', label: 'Intermediate', description: 'Packet Tracer CLI verification, subnetting math, protocol behavior, and configuration.' },
  { id: 'advanced', label: 'Advanced', description: 'Boson ExSim-style multi-step troubleshooting, routing tie-breakers, and edge cases.' }
];

export const CCNA_RESOURCES = [
  {
    id: 'ccst-blueprint',
    name: 'Cisco CCST Networking (100-150) Exam Topics',
    format: 'Official Cisco blueprint (6 domains, 50-minute exam)',
    url: 'https://learningnetwork.cisco.com/s/ccst-networking-exam-topics',
    bestFor: 'Official entry-level Cisco networking certification objectives: standards, addressing, endpoints/media, infrastructure, diagnosing problems, and security.',
    domains: ['Network Fundamentals', 'Network Access', 'IP Connectivity', 'IP Services', 'Security Fundamentals']
  },
  {
    id: 'jeremy',
    name: "Jeremy's IT Lab",
    format: 'Free YouTube course, Anki flashcards, Packet Tracer labs',
    url: 'https://www.youtube.com/playlist?list=PLxbwE86jKRgMpuZuLBivzlM8s2Dk5lXBQ',
    bestFor: 'Complete end-to-end 200-301 syllabus coverage with daily Anki spaced repetition and lab walkthroughs.',
    domains: ['Network Fundamentals', 'Network Access', 'IP Connectivity', 'IP Services', 'Security Fundamentals', 'Automation and Programmability']
  },
  {
    id: 'packet-tracer',
    name: 'Cisco Packet Tracer',
    format: 'Free network simulator (Cisco Networking Academy)',
    url: 'https://www.netacad.com/cisco-packet-tracer',
    bestFor: 'Hands-on Cisco IOS CLI practice: VLANs, 802.1Q trunks, OSPF, NAT, ACLs, and show-command troubleshooting.',
    domains: ['Network Access', 'IP Connectivity', 'IP Services', 'Security Fundamentals']
  },
  {
    id: 'boson',
    name: 'Boson ExSim-Max for CCNA',
    format: 'Exam simulation engine with detailed answer rationales',
    url: 'https://www.boson.com/practice-exam/200-301-cisco-ccna-practice-exam',
    bestFor: 'Exam-day pacing, reading tricky Cisco wording, and closing weak spots with deep explanations.',
    domains: ['IP Connectivity', 'Security Fundamentals', 'Network Access', 'Automation and Programmability']
  },
  {
    id: 'keith-barker',
    name: 'Keith Barker',
    format: 'YouTube visual labs, subnetting drills, quiz playlists',
    url: 'https://www.youtube.com/@KeithBarker',
    bestFor: 'Fast IPv4 subnetting intuition, visual packet-walk explanations, and short topic refreshers.',
    domains: ['Network Fundamentals', 'IP Connectivity', 'Security Fundamentals']
  },
  {
    id: 'networkchuck',
    name: 'NetworkChuck',
    format: 'YouTube CCNA playlist & subnetting speed-runs',
    url: 'https://www.youtube.com/@NetworkChuck',
    bestFor: 'High-energy conceptual refreshers on subnetting, VLANs, routing fundamentals, and lab motivation.',
    domains: ['Network Fundamentals', 'Network Access', 'IP Connectivity']
  }
];

export const CCNA_QUESTIONS_CORE = [
  /* =========================================================
   * 1. NETWORK FUNDAMENTALS (10 questions: 4 Basic, 3 Interm, 3 Adv)
   * ========================================================= */
  {
    id: 'NF-B1',
    domain: 'fundamentals',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 3: The OSI Model & TCP/IP Suite',
    prompt: 'At which layer of the OSI model are logical IP addresses added to a segment to form a packet?',
    options: [
      'Layer 2 (Data Link)',
      'Layer 3 (Network)',
      'Layer 4 (Transport)',
      'Layer 5 (Session)'
    ],
    answer: [1],
    explanation: 'Layer 3 (Network) encapsulates Layer 4 segments with source and destination logical IP addresses to create packets. Layer 2 adds MAC addresses and a Frame Check Sequence (FCS) to create frames; Layer 4 adds TCP/UDP port numbers to create segments.',
    iosCommand: 'show ip interface brief'
  },
  {
    id: 'NF-B2',
    domain: 'fundamentals',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 2: Interfaces and Cables',
    prompt: 'Which Ethernet cable type and maximum distance apply to the 1000BASE-T standard?',
    options: [
      'Cat5e or better UTP, up to 100 meters',
      'Cat3 UTP, up to 100 meters',
      'Multimode fiber, up to 550 meters',
      'Single-mode fiber, up to 5 kilometers'
    ],
    answer: [0],
    explanation: '1000BASE-T (Gigabit Ethernet over copper) uses all four wire pairs of Cat5e (or better) UTP cabling for a maximum segment length of 100 meters. 1000BASE-SX uses multimode fiber (~550 m) and 1000BASE-LX uses single-mode fiber (up to 5 km).'
  },
  {
    id: 'NF-B3',
    domain: 'fundamentals',
    level: 'basic',
    type: 'multi',
    source: 'NetworkChuck',
    studyRef: 'TCP vs UDP & Well-Known Ports',
    prompt: 'Which two protocols rely on UDP at the Transport layer? (Choose two.)',
    options: [
      'SNMP (port 161)',
      'SSH (port 22)',
      'TFTP (port 69)',
      'HTTPS (port 443)',
      'Telnet (port 23)'
    ],
    answer: [0, 2],
    explanation: 'SNMP (161/162) and TFTP (69) use UDP for low-overhead, connectionless transport. SSH (22), HTTPS (443), and Telnet (23) require reliable, connection-oriented TCP.'
  },
  {
    id: 'NF-B4',
    domain: 'fundamentals',
    level: 'basic',
    type: 'single',
    source: 'Keith Barker',
    studyRef: 'IPv4 Private Addressing (RFC 1918)',
    prompt: 'Which IPv4 address falls within the RFC 1918 Class B private address range?',
    options: [
      '172.15.254.1',
      '172.24.10.5',
      '172.32.0.1',
      '192.169.1.10'
    ],
    answer: [1],
    explanation: 'RFC 1918 reserves 172.16.0.0/12 (172.16.0.0 through 172.31.255.255) for Class B private networks. 172.15.x.x and 172.32.x.x are public IPv4 addresses, as is 192.169.1.10 (private Class C is 192.168.0.0/16).'
  },
  {
    id: 'NF-I1',
    domain: 'fundamentals',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Switch MAC Address Table & Frame Forwarding',
    prompt: 'A switch receives an Ethernet frame on interface Fa0/1 with destination MAC 000C.29AB.1234. The MAC address table does not contain an entry for 000C.29AB.1234. What does the switch do?',
    options: [
      'Drops the frame and sends an ICMP Destination Unreachable message',
      'Forwards the frame out all ports in the same VLAN, including Fa0/1',
      'Floods the frame out all ports in the same VLAN except Fa0/1',
      'Sends an ARP request out all trunk ports to locate the MAC address'
    ],
    answer: [2],
    explanation: 'When a switch receives an unknown unicast frame, it floods the frame out every active port in the same VLAN except the ingress port (Fa0/1). Switches do not generate ARP requests on behalf of hosts and never reflect a frame back out the receiving port.',
    iosCommand: 'show mac address-table'
  },
  {
    id: 'NF-I2',
    domain: 'fundamentals',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 31: IPv6 Addressing Fundamentals',
    prompt: 'Which IPv6 address is the properly compressed form of 2001:0db8:0000:0000:00a0:0000:0000:0001?',
    options: [
      '2001:db8::a0::1',
      '2001:db8::a0:0:0:1',
      '2001:db8:0:0:a:0:0:1',
      '2001:db8::a:0:0:1'
    ],
    answer: [1],
    explanation: 'IPv6 compression removes leading zeros in each quartet (00a0 becomes a0, NOT a) and replaces one contiguous run of all-zero quartets with :: (used only once per address). Using :: twice (2001:db8::a0::1) is invalid because the length of each compressed section becomes ambiguous.'
  },
  {
    id: 'NF-I3',
    domain: 'fundamentals',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Interface Counters & Duplex Mismatch',
    cli: `SW1# show interfaces GigabitEthernet0/1
GigabitEthernet0/1 is up, line protocol is up (connected)
  Half-duplex, 100Mb/s, media type is 10/100/1000BaseTX
  0 input errors, 0 CRC, 0 frame, 0 overrun, 0 ignored
  1482 collisions, 912 late collisions, 0 deferred`,
    prompt: 'Review the interface output from SW1. What is the most likely root cause of the incrementing late collisions?',
    options: [
      'A failing SFP optic on the fiber uplink',
      'A duplex mismatch where the neighboring device is set to full-duplex',
      'An MTU mismatch between the switch and the connected host',
      'A broadcast storm caused by a Layer 2 switching loop'
    ],
    answer: [1],
    explanation: 'Late collisions (collisions occurring after the first 64 bytes of a frame) on a half-duplex port are the classic symptom of a duplex mismatch. The full-duplex neighbor transmits while receiving without running CSMA/CD, colliding with the half-duplex side mid-frame. Fix by enabling auto-negotiation or hardcoding full-duplex on both ends.',
    iosCommand: 'show interfaces status'
  },
  {
    id: 'NF-A1',
    domain: 'fundamentals',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'IPv6 EUI-64 Interface ID Generation',
    prompt: 'A router interface has MAC address 001A.2B3C.4D5E and is configured with `ipv6 address 2001:db8:1::/64 eui-64`. What is the resulting IPv6 address?',
    options: [
      '2001:db8:1::001a:2bff:fe3c:4d5e',
      '2001:db8:1::021a:2bff:fe3c:4d5e',
      '2001:db8:1::021a:2bfe:ff3c:4d5e',
      '2001:db8:1::011a:2bff:fe3c:4d5e'
    ],
    answer: [1],
    explanation: 'EUI-64 splits the 48-bit MAC in half (001A:2B and 3C:4D5E), inserts FFFE in the middle (001A:2BFF:FE3C:4D5E), and inverts the 7th bit (Universal/Local bit) of the first byte. 0x00 (0000 0000) with bit 7 flipped becomes 0x02 (0000 0010), yielding 021a:2bff:fe3c:4d5e.',
    iosCommand: 'show ipv6 interface brief'
  },
  {
    id: 'NF-A2',
    domain: 'fundamentals',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Cisco Spine-Leaf & Three-Tier Architectures',
    prompt: 'Why is a Cisco Spine-Leaf data center topology preferred over a traditional three-tier campus design for east-west server traffic?',
    options: [
      'Every leaf switch connects directly to every other leaf switch for single-hop forwarding',
      'Every leaf switch connects to every spine switch, guaranteeing predictable two-hop latency and equal-cost multipath',
      'Spine switches run STP to block redundant links and simplify Layer 2 broadcast domains',
      'Leaf switches aggregate WAN circuits directly to eliminate the core layer'
    ],
    answer: [1],
    explanation: 'In a Spine-Leaf (Clos) architecture, every leaf connects to every spine (and leaves never connect directly to each other, nor do spines connect to each other). Any server-to-server (east-west) flow traverses exactly leaf -> spine -> leaf with predictable latency and Layer 3 ECMP rather than STP-blocked links.'
  },
  {
    id: 'NF-A3',
    domain: 'fundamentals',
    level: 'advanced',
    type: 'single',
    source: 'Keith Barker',
    studyRef: 'IPv4 Packet Walk: L2 vs L3 Header Rewriting',
    prompt: 'When an IPv4 packet travels from PC1 through R1 and R2 to Server1 on a remote subnet, which header fields change at each router hop?',
    options: [
      'Source IP, Destination IP, and TTL',
      'Source MAC, Destination MAC, and IP TTL (and header checksum)',
      'Source MAC, Destination MAC, and TCP sequence number',
      'Destination IP, Source MAC, and Destination MAC'
    ],
    answer: [1],
    explanation: 'Assuming no NAT, the source and destination IP addresses remain unchanged end-to-end. At every Layer 3 hop, the router decrements the IPv4 TTL by 1, recalculates the IPv4 header checksum, and re-encapsulates the packet in a new Layer 2 frame with the router egress interface MAC as source and the next-hop MAC as destination.'
  },

  /* =========================================================
   * 2. NETWORK ACCESS (10 questions: 3 Basic, 4 Interm, 3 Adv)
   * ========================================================= */
  {
    id: 'NA-B1',
    domain: 'access',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 16 & 17: VLANs and 802.1Q Trunking',
    prompt: 'How does IEEE 802.1Q handle frames belonging to the native VLAN when crossing a trunk link by default?',
    options: [
      'Tags them with VLAN ID 0',
      'Forwards them untagged across the trunk',
      'Encapsulates them inside an ISL header',
      'Drops them unless `vlan dot1q tag native` is configured'
    ],
    answer: [1],
    explanation: 'By default, IEEE 802.1Q sends native VLAN frames (VLAN 1 by default) untagged across a trunk link. Both sides of the trunk must agree on the native VLAN to prevent VLAN hopping and STP/CDP mismatches.',
    iosCommand: 'show interfaces trunk'
  },
  {
    id: 'NA-B2',
    domain: 'access',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 20: Spanning Tree Protocol (STP)',
    prompt: 'What is the default Spanning Tree bridge priority on a Cisco Catalyst switch for VLAN 10 when using PVST+?',
    options: [
      '4096',
      '32768',
      '32778',
      '61440'
    ],
    answer: [2],
    explanation: 'With Extended System ID enabled (default on modern Cisco switches), the Bridge Priority equals Base Priority (32768) + VLAN ID. For VLAN 10, 32768 + 10 = 32778.',
    iosCommand: 'show spanning-tree vlan 10'
  },
  {
    id: 'NA-B3',
    domain: 'access',
    level: 'basic',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'CDP vs LLDP Neighbor Discovery',
    prompt: 'Which protocol is an IEEE vendor-neutral Layer 2 neighbor discovery protocol that can exchange device information between Cisco and non-Cisco switches?',
    options: [
      'CDP (Cisco Discovery Protocol)',
      'LLDP (Link Layer Discovery Protocol, IEEE 802.1AB)',
      'DTP (Dynamic Trunking Protocol)',
      'VTP (VLAN Trunking Protocol)'
    ],
    answer: [1],
    explanation: 'LLDP (IEEE 802.1AB) is the open, vendor-neutral Layer 2 discovery protocol. CDP, DTP, and VTP are Cisco proprietary.',
    iosCommand: 'lldp run / show lldp neighbors detail'
  },
  {
    id: 'NA-I1',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Dynamic Trunking Protocol (DTP) Negotiation',
    prompt: 'SW1 interface Gi0/1 is configured with `switchport mode dynamic auto`. Which configuration on the connected SW2 interface Gi0/1 will NOT form a trunk?',
    options: [
      'switchport mode trunk',
      'switchport mode dynamic desirable',
      'switchport mode dynamic auto',
      'switchport mode trunk (with switchport nonegotiate removed)'
    ],
    answer: [2],
    explanation: 'Dynamic Auto passively waits for the other side to initiate trunking. If both sides are set to Dynamic Auto, neither initiates negotiation and the link becomes an access port. Dynamic Desirable or unconditional Trunk will form a trunk with Dynamic Auto.'
  },
  {
    id: 'NA-I2',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 23: EtherChannel (LACP & PAgP)',
    prompt: 'Which EtherChannel mode pairing will successfully form an IEEE 802.3ad (LACP) bundle?',
    options: [
      'Active on SW1 and Passive on SW2',
      'Passive on SW1 and Passive on SW2',
      'Desirable on SW1 and Active on SW2',
      'Auto on SW1 and Passive on SW2'
    ],
    answer: [0],
    explanation: 'LACP uses Active and Passive modes. At least one end must be Active (Active-Active or Active-Passive) to negotiate the channel. Passive-Passive will not form a bundle. Desirable and Auto are Cisco-proprietary PAgP modes and cannot mix with LACP.',
    iosCommand: 'show etherchannel summary'
  },
  {
    id: 'NA-I3',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 21: Rapid Spanning Tree Protocol (RSTP 802.1w)',
    prompt: 'Which three port states exist in Rapid Spanning Tree Protocol (IEEE 802.1w)?',
    options: [
      'Blocking, Listening, Learning',
      'Discarding, Learning, Forwarding',
      'Disabled, Blocking, Forwarding',
      'Alternate, Backup, Forwarding'
    ],
    answer: [1],
    explanation: 'RSTP collapses the legacy 802.1D Disabled, Blocking, and Listening states into a single Discarding state. The three RSTP port states are Discarding, Learning, and Forwarding. (Alternate and Backup are port roles, not states.)'
  },
  {
    id: 'NA-I4',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 56: Wireless Architectures & CAPWAP',
    prompt: 'In a Cisco split-MAC wireless architecture using a Wireless LAN Controller (WLC), which protocol encapsulates control and data traffic between Lightweight APs and the WLC?',
    options: [
      'GRE over IPsec (IP protocol 47)',
      'CAPWAP over UDP ports 5246 (control) and 5247 (data)',
      'LWAPP over TCP ports 12222 and 12223',
      '802.1X over EAPOL'
    ],
    answer: [1],
    explanation: 'Cisco Lightweight APs communicate with the WLC using CAPWAP (Control and Provisioning of Wireless Access Points) over UDP 5246 (encrypted control plane via DTLS) and UDP 5247 (data plane).'
  },
  {
    id: 'NA-A1',
    domain: 'access',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'STP Root Port Tie-Breakers',
    cli: `SW2 (Non-Root) has two Gigabit links to SW1 (Root Bridge):
  Link A: SW2 Gi0/1 <---> SW1 Gi0/2
  Link B: SW2 Gi0/2 <---> SW1 Gi0/1
All port priorities are default (128). Root path cost is equal (4).`,
    prompt: 'Which interface on SW2 becomes the Root Port, and why?',
    options: [
      'SW2 Gi0/1, because SW2 has the lower local port ID',
      'SW2 Gi0/2, because it receives BPDUs with the lower sender Port ID (SW1 Gi0/1)',
      'Both ports become Root Ports and load-balance via PVST+',
      'SW2 Gi0/1, because GigabitEthernet interfaces tie-break on MAC address'
    ],
    answer: [1],
    explanation: 'When root path cost and sender Bridge ID are tied (both links go to the same upstream switch SW1), STP tie-breaks on the lowest **sender (upstream)** Port ID — NOT the local port ID. SW1 Gi0/1 (128.1) is lower than SW1 Gi0/2 (128.2), so SW2 Gi0/2 becomes the Root Port and SW2 Gi0/1 is blocked.',
    iosCommand: 'show spanning-tree detail'
  },
  {
    id: 'NA-A2',
    domain: 'access',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'EtherChannel Misconfiguration Troubleshooting',
    cli: `SW1# show etherchannel summary
Group  Port-channel  Protocol    Ports
------+-------------+-----------+------------------------
1      Po1(SD)        LACP       Gi0/1(I) Gi0/2(I)`,
    prompt: 'What does the `(I)` flag next to Gi0/1 and Gi0/2 indicate in the `show etherchannel summary` output?',
    options: [
      'The ports are bundled and in-use in Layer 2 mode',
      'The ports are operating stand-alone (independent) because LACP negotiation failed',
      'The ports are err-disabled due to a speed/duplex mismatch',
      'The ports are suspended pending STP PortFast'
    ],
    answer: [1],
    explanation: 'In `show etherchannel summary`, `(SD)` means Layer 2 Switched and Down, while `(I)` means Stand-alone (individual). This typically happens when the remote switch is not running LACP (e.g., set to `on` or no EtherChannel configured). Bundled working ports show `(P)` and `Po1(SU)`.',
    iosCommand: 'show etherchannel summary'
  },
  {
    id: 'NA-A3',
    domain: 'access',
    level: 'advanced',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'STP PortFast & BPDU Guard Recovery',
    prompt: 'An access port configured with `spanning-tree portfast` and `spanning-tree bpduguard enable` receives a BPDU from an unauthorized switch plugged into a wall jack. What happens to the port?',
    options: [
      'It immediately transitions to the STP Blocking state and remains up',
      'It ignores the BPDU and stays in Forwarding state',
      'It is placed into the `err-disabled` state until manually bounced or recovered via errdisable recovery',
      'It shuts down the entire VLAN on that switch'
    ],
    answer: [2],
    explanation: 'BPDU Guard protects PortFast access ports from accidental or rogue switches. Receiving any BPDU on a BPDU Guard-enabled port immediately puts the interface into `err-disabled` state (`shutdown` / `no shutdown` or `errdisable recovery cause bpduguard` is needed to restore it).',
    iosCommand: 'show interfaces status err-disabled'
  },

  /* =========================================================
   * 3. IP CONNECTIVITY (12 questions: 4 Basic, 4 Interm, 4 Adv)
   * ========================================================= */
  {
    id: 'IC-B1',
    domain: 'connectivity',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 24: Routing Fundamentals & Administrative Distance',
    prompt: 'What is the default Administrative Distance (AD) of OSPF on a Cisco IOS router?',
    options: [
      '90',
      '100',
      '110',
      '120'
    ],
    answer: [2],
    explanation: 'Default Cisco AD values to memorize: Connected (0), Static (1), eBGP (20), Internal EIGRP (90), OSPF (110), IS-IS (115), RIP (120), External EIGRP (170), iBGP (200).'
  },
  {
    id: 'IC-B2',
    domain: 'connectivity',
    level: 'basic',
    type: 'single',
    source: 'NetworkChuck',
    studyRef: 'Default Static Route Configuration',
    prompt: 'Which Cisco IOS global configuration command configures a default IPv4 static route pointing to next-hop 203.0.113.1?',
    options: [
      'ip route 0.0.0.0 255.255.255.255 203.0.113.1',
      'ip route 0.0.0.0 0.0.0.0 203.0.113.1',
      'ip default-gateway 203.0.113.1',
      'route 0.0.0.0/0 203.0.113.1'
    ],
    answer: [1],
    explanation: 'On a Layer 3 router, `ip route 0.0.0.0 0.0.0.0 <next-hop>` installs a default route (`S* 0.0.0.0/0`). `ip default-gateway` is used on Layer 2 switches when `ip routing` is disabled.',
    iosCommand: 'show ip route static'
  },
  {
    id: 'IC-B3',
    domain: 'connectivity',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 26: OSPFv2 Fundamentals',
    prompt: 'Which multicast IPv4 address do all OSPFv2 routers listen to for Hello packets?',
    options: [
      '224.0.0.2',
      '224.0.0.5',
      '224.0.0.9',
      '224.0.0.10'
    ],
    answer: [1],
    explanation: 'OSPF uses 224.0.0.5 (AllSPFRouters) for Hellos and DR-to-DROther updates, and 224.0.0.6 (AllDRouters) for DROther-to-DR/BDR updates. 224.0.0.9 is RIPv2 and 224.0.0.10 is EIGRP.'
  },
  {
    id: 'IC-B4',
    domain: 'connectivity',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 35: First Hop Redundancy Protocols (HSRP)',
    prompt: 'What is the virtual MAC address used by HSRPv2 for group 10 (0x00A)?',
    options: [
      '0000.0C07.AC0A',
      '0000.0C9F.F00A',
      '0000.5E00.010A',
      '0007.B400.0A01'
    ],
    answer: [1],
    explanation: 'HSRPv2 uses 0000.0C9F.Fxxx (where xxx is the 3-hex-digit group number, so group 10 = 00A -> 0000.0C9F.F00A). HSRPv1 uses 0000.0C07.ACxx, VRRP uses 0000.5E00.01xx, and GLBP uses 0007.B400.xxxx.',
    iosCommand: 'show standby brief'
  },
  {
    id: 'IC-I1',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: 'Keith Barker',
    studyRef: 'Routing Table Longest Prefix Match',
    cli: `R1# show ip route
O    10.10.0.0/16 [110/2] via 192.168.1.2, Gi0/0
D    10.10.4.0/22 [90/3072] via 192.168.2.2, Gi0/1
S    10.10.5.0/24 [1/0] via 192.168.3.2
O    10.10.5.128/25 [110/20] via 192.168.4.2, Gi0/2`,
    prompt: 'R1 receives a packet destined for 10.10.5.130. Which next-hop IP address will R1 forward the packet to?',
    options: [
      '192.168.1.2',
      '192.168.2.2',
      '192.168.3.2',
      '192.168.4.2'
    ],
    answer: [3],
    explanation: 'Routers ALWAYS select the **longest prefix match** first, regardless of Administrative Distance or metric. All four routes match 10.10.5.130, but `10.10.5.128/25` (10.10.5.128–10.10.5.255) has the longest mask (/25), beating even the static route (/24 with AD 1).'
  },
  {
    id: 'IC-I2',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Floating Static Routes',
    prompt: 'A router learns 192.168.50.0/24 via OSPF (AD 110). You want to configure a backup floating static route via 10.0.0.2 that only enters the routing table if the OSPF route fails. Which command achieves this?',
    options: [
      'ip route 192.168.50.0 255.255.255.0 10.0.0.2 90',
      'ip route 192.168.50.0 255.255.255.0 10.0.0.2 110',
      'ip route 192.168.50.0 255.255.255.0 10.0.0.2 130',
      'ip route 192.168.50.0 255.255.255.0 10.0.0.2 1'
    ],
    answer: [2],
    explanation: 'A floating static route must have an Administrative Distance higher (less trusted) than the primary dynamic route. Since OSPF has AD 110, setting the static route AD to 130 keeps it out of the routing table until OSPF loses the route.',
    iosCommand: 'show ip route'
  },
  {
    id: 'IC-I3',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 27: OSPF Router ID Selection',
    prompt: 'An OSPF process starts on a router with NO manual `router-id` configured. The router has Loopback0 (10.1.1.1/32, up/up), Loopback1 (172.16.1.1/32, administratively down), and Gi0/0 (203.0.113.5/24, up/up). What becomes the OSPF Router ID?',
    options: [
      '10.1.1.1',
      '172.16.1.1',
      '203.0.113.5',
      '0.0.0.0 until manually configured'
    ],
    answer: [0],
    explanation: 'OSPF Router ID election order: (1) manual `router-id`, (2) highest IPv4 address on an **active (up/up)** loopback interface, (3) highest IPv4 address on an active physical interface. Because Loopback1 is administratively down, Loopback0 (10.1.1.1) wins over physical interface Gi0/0.',
    iosCommand: 'show ip protocols'
  },
  {
    id: 'IC-I4',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Router-on-a-Stick Inter-VLAN Routing',
    cli: `R1(config)# interface g0/0.20
R1(config-subif)# ip address 192.168.20.1 255.255.255.0
% Configuring IP routing on a LAN subinterface is only allowed if that
subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q,
or ISL vLAN.`,
    prompt: 'Why did Cisco IOS reject the `ip address` command on subinterface `g0/0.20`?',
    options: [
      'The parent interface g0/0 is still in shutdown state',
      'The `encapsulation dot1Q 20` command must be entered before assigning an IP address',
      'Subinterfaces only support IPv6 addresses unless `ip routing` is enabled',
      'VLAN 20 must first be created in the router VLAN database'
    ],
    answer: [1],
    explanation: 'On a router subinterface for Router-on-a-Stick, you must specify the 802.1Q VLAN tag (`encapsulation dot1Q 20`) BEFORE IOS allows you to assign an IP address to the subinterface.',
    iosCommand: 'encapsulation dot1Q 20'
  },
  {
    id: 'IC-A1',
    domain: 'connectivity',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'OSPF Reference Bandwidth & Cost Calculation',
    prompt: 'With default OSPF settings (`auto-cost reference-bandwidth 100`), what OSPF cost does a router assign to a 100 Mbps FastEthernet link versus a 10 Gbps TenGigabitEthernet link?',
    options: [
      '1 for FastEthernet and 0.01 for TenGigabitEthernet',
      '1 for FastEthernet and 1 for TenGigabitEthernet',
      '10 for FastEthernet and 1 for TenGigabitEthernet',
      '100 for FastEthernet and 1 for TenGigabitEthernet'
    ],
    answer: [1],
    explanation: 'OSPF Cost = Reference Bandwidth / Interface Bandwidth, with any result less than 1 rounded up to 1. At the default 100 Mbps reference bandwidth, FastEthernet (100/100 = 1), GigabitEthernet (100/1000 = 0.1 -> 1), and 10G (100/10000 -> 1) all get Cost 1! Raising `auto-cost reference-bandwidth 10000` (or 100000) across all OSPF routers fixes this.',
    iosCommand: 'auto-cost reference-bandwidth 10000'
  },
  {
    id: 'IC-A2',
    domain: 'connectivity',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'OSPF Neighbor Adjacency Stuck in EXSTART / 2WAY',
    cli: `R1# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
2.2.2.2           0   2WAY/DROTHER    00:00:34    10.0.12.2       GigabitEthernet0/0
3.3.3.3           1   FULL/DR         00:00:38    10.0.12.3       GigabitEthernet0/0`,
    prompt: 'R1 has priority 0 on Gi0/0 and shows neighbor 2.2.2.2 stuck in `2WAY/DROTHER`. What should the engineer do?',
    options: [
      'Change the MTU on R1 Gi0/0 to match R2',
      'Fix the OSPF hello/dead timer mismatch between R1 and R2',
      'Take no action — 2WAY is the normal, healthy state between two DROther routers on a broadcast segment',
      'Clear the OSPF process on R1 so it can elect a BDR'
    ],
    answer: [2],
    explanation: 'On a broadcast multi-access segment (Ethernet), DROther routers only form FULL adjacencies with the DR and BDR. Between two DROther routers, remaining in `2WAY/DROTHER` is completely normal and expected behavior — it reduces LSA flooding overhead.',
    iosCommand: 'show ip ospf neighbor'
  },
  {
    id: 'IC-A3',
    domain: 'connectivity',
    level: 'advanced',
    type: 'multi',
    source: 'Boson ExSim',
    studyRef: 'OSPF Adjacency Requirements',
    prompt: 'Two routers connected over Ethernet fail to form an OSPF neighbor relationship. Which two parameters MUST match on both routers for an adjacency to reach FULL? (Choose two.)',
    options: [
      'OSPF Process ID',
      'OSPF Area ID',
      'Hello and Dead intervals',
      'OSPF Router ID',
      'Interface OSPF Priority'
    ],
    answer: [1, 2],
    explanation: 'OSPF neighbors must match Area ID, Hello/Dead timers, subnet/mask, authentication, and MTU (to pass ExStart). OSPF Process ID is locally significant and does NOT need to match; Router IDs MUST be unique, and priorities do not need to match.'
  },
  {
    id: 'IC-A4',
    domain: 'connectivity',
    level: 'advanced',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'IPv6 Static Routing & Link-Local Next Hop',
    prompt: 'When configuring an IPv6 static route using a neighbor link-local address (`fe80::2`) as the next hop, what else is required in the `ipv6 route` command?',
    options: [
      'The administrative distance must be explicitly set',
      'The local exit interface (e.g., `g0/0`) must also be specified',
      'The `ipv6 cef` command must be disabled',
      'The neighbor global unicast address must be appended'
    ],
    answer: [1],
    explanation: 'Because link-local addresses (`fe80::/10`) are only unique per link and exist on every IPv6-enabled interface, the router cannot determine which interface to use from `fe80::2` alone. You must specify both the exit interface and the link-local next hop: `ipv6 route 2001:db8:2::/64 g0/0 fe80::2`.',
    iosCommand: 'ipv6 route 2001:db8:2::/64 g0/0 fe80::2'
  },

  /* =========================================================
   * 4. IP SERVICES (10 questions: 3 Basic, 4 Interm, 3 Adv)
   * ========================================================= */
  {
    id: 'IS-B1',
    domain: 'services',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 40: DHCP & Relay Agent',
    prompt: 'What is the correct sequence of the four DHCPv4 messages exchanged when a client leases an IP address?',
    options: [
      'Discover, Request, Offer, Acknowledge',
      'Discover, Offer, Request, Acknowledge',
      'Request, Offer, Discover, Acknowledge',
      'Offer, Discover, Acknowledge, Request'
    ],
    answer: [1],
    explanation: 'Remember DORA: Discover (client broadcast), Offer (server), Request (client broadcast), Acknowledge (server).'
  },
  {
    id: 'IS-B2',
    domain: 'services',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 42: Syslog Severity Levels',
    prompt: 'In Cisco Syslog, which severity level number corresponds to `Error` messages?',
    options: [
      'Level 2',
      'Level 3',
      'Level 4',
      'Level 5'
    ],
    answer: [1],
    explanation: 'Mnemonic: "Every Awesome Cisco Engineer Will Need Icecream Daily": 0-Emergencies, 1-Alerts, 2-Critical, 3-Errors, 4-Warnings, 5-Notifications, 6-Informational, 7-Debugging. Configuring `logging trap 3` logs levels 0 through 3.',
    iosCommand: 'show logging'
  },
  {
    id: 'IS-B3',
    domain: 'services',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 41: NTP Fundamentals',
    prompt: 'An NTP server directly synchronized to an atomic clock or GPS receiver operates at Stratum 1. If Switch A syncs to a Stratum 2 server, what stratum is Switch A?',
    options: [
      'Stratum 1',
      'Stratum 2',
      'Stratum 3',
      'Stratum 16'
    ],
    answer: [2],
    explanation: 'Each hop away from the Stratum 0 reference clock increments the stratum by 1. Syncing to a Stratum 2 server makes Switch A Stratum 3. Stratum 15 is the lowest valid stratum; 16 means unsynchronized.',
    iosCommand: 'show ntp status'
  },
  {
    id: 'IS-I1',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'DHCP Relay Agent (`ip helper-address`)',
    prompt: 'PC1 is in VLAN 10 (10.10.10.0/24) and the DHCP server is in VLAN 99 at 10.10.99.5. Where must the `ip helper-address 10.10.99.5` command be configured?',
    options: [
      'On the router interface facing the DHCP server (VLAN 99)',
      'On the router interface serving as the default gateway for PC1 (VLAN 10)',
      'In global configuration mode on the DHCP server',
      'On every access switch port in VLAN 10'
    ],
    answer: [1],
    explanation: 'Routers drop broadcast packets by default, so `ip helper-address` must be applied on the router interface receiving the client DHCP Discover broadcasts (VLAN 10 gateway). The router converts the broadcast into a unicast packet addressed to 10.10.99.5.',
    iosCommand: 'ip helper-address 10.10.99.5'
  },
  {
    id: 'IS-I2',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 44: NAT & PAT Terminology',
    prompt: 'In Cisco NAT terminology, what is the **Inside Global** address?',
    options: [
      'The private IP address assigned to a host on the internal LAN',
      'The public IP address that represents an internal host to the outside internet',
      'The public IP address of an external web server',
      'The private IP address used by the router loopback interface'
    ],
    answer: [1],
    explanation: 'Inside Local = internal host private IP; Inside Global = public IP representing the internal host to the outside world; Outside Global = actual public IP of the remote server; Outside Local = IP of the remote host as seen by the inside network.',
    iosCommand: 'show ip nat translations'
  },
  {
    id: 'IS-I3',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 43: SNMPv2c vs SNMPv3',
    prompt: 'Which SNMPv3 security level provides both authentication (SHA/MD5) and encryption (AES/DES) for management traffic?',
    options: [
      'noAuthNoPriv',
      'authNoPriv',
      'authPriv',
      'privOnly'
    ],
    answer: [2],
    explanation: 'SNMPv3 offers three security levels: `noAuthNoPriv` (username only), `authNoPriv` (authentication, no encryption), and `authPriv` (both authentication and encryption — recommended for production).'
  },
  {
    id: 'IS-I4',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Configuring SSH on Cisco IOS',
    prompt: 'Which set of prerequisites is required before `crypto key generate rsa` will succeed on a fresh Cisco router?',
    options: [
      'A configured non-default hostname and an `ip domain-name`',
      'An active Telnet session and an enable password',
      'An OSPF Router ID and a loopback interface',
      'A TACACS+ server IP address and shared secret'
    ],
    answer: [0],
    explanation: 'Cisco IOS combines the device hostname and domain name to name the RSA key pair (e.g., `R1.example.com`). You must set a non-default `hostname` and `ip domain-name` before generating RSA keys (recommended 2048 bits) and setting `transport input ssh` on `line vty 0 15`.',
    iosCommand: 'show ip ssh'
  },
  {
    id: 'IS-A1',
    domain: 'services',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'PAT (NAT Overload) Troubleshooting',
    cli: `R1# show running-config | section nat|access-list|interface
interface GigabitEthernet0/0
 ip address 192.168.10.1 255.255.255.0
 ip nat inside
interface GigabitEthernet0/1
 ip address 203.0.113.2 255.255.255.252
 ip nat outside
access-list 1 permit 192.168.20.0 0.0.0.255
ip nat inside source list 1 interface GigabitEthernet0/1 overload`,
    prompt: 'Hosts on 192.168.10.0/24 cannot reach the internet through R1. What is the configuration error?',
    options: [
      'The `overload` keyword should be removed for interface PAT',
      'ACL 1 permits 192.168.20.0/24 instead of the LAN subnet 192.168.10.0/24',
      '`ip nat inside` and `ip nat outside` are reversed on the interfaces',
      'A NAT pool is mandatory whenever `overload` is used'
    ],
    answer: [1],
    explanation: 'The `ip nat inside` / `outside` directions and `overload` syntax are correct, but `access-list 1` matches `192.168.20.0 0.0.0.255` instead of `192.168.10.0 0.0.0.255`. Packets from 192.168.10.0/24 are never matched for translation.',
    iosCommand: 'show ip nat statistics'
  },
  {
    id: 'IS-A2',
    domain: 'services',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'QoS Per-Hop Behavior & DSCP Markings',
    prompt: 'Which DSCP marking is specifically recommended for real-time VoIP voice bearer traffic requiring low latency and low jitter (Priority Queueing / LLQ)?',
    options: [
      'CS0 (Default / Best Effort)',
      'AF21 (Assured Forwarding)',
      'EF (Expedited Forwarding, DSCP 46)',
      'CS1 (Scavenger)'
    ],
    answer: [2],
    explanation: 'Expedited Forwarding (EF, DSCP value 46) is the standard marking for VoIP voice payload traffic, placing it in the Low Latency Queue (LLQ) for strict priority forwarding. Call signaling (SIP/SCCP) typically uses CS3 (24) or AF31 (26).'
  },
  {
    id: 'IS-A3',
    domain: 'services',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'QoS Policing vs Shaping',
    prompt: 'What is the primary behavioral difference between QoS traffic policing and traffic shaping when traffic exceeds the configured rate?',
    options: [
      'Policing buffers excess packets in a queue; shaping immediately drops them',
      'Policing drops or remarks excess packets immediately; shaping buffers excess packets to smooth bursts',
      'Policing operates only outbound; shaping operates only inbound',
      'Policing uses Layer 2 CoS only; shaping uses Layer 3 DSCP only'
    ],
    answer: [1],
    explanation: 'Traffic policing drops (or remarks to a lower priority) exceeding traffic immediately, causing TCP retransmissions and sawtooth throughput. Traffic shaping buffers excess packets in memory and releases them smoothly at the configured rate, adding slight delay instead of drops.'
  },

  /* =========================================================
   * 5. SECURITY FUNDAMENTALS (10 questions: 3 Basic, 4 Interm, 3 Adv)
   * ========================================================= */
  {
    id: 'SF-B1',
    domain: 'security',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 34: Standard vs Extended ACL Placement',
    prompt: 'According to Cisco best practices, where should Standard ACLs and Extended ACLs be placed?',
    options: [
      'Standard closest to the source; Extended closest to the destination',
      'Standard closest to the destination; Extended closest to the source',
      'Both Standard and Extended closest to the source',
      'Both Standard and Extended on the core switch only'
    ],
    answer: [1],
    explanation: 'Standard ACLs filter ONLY by source IP, so placing them near the source would block that host from reaching all other destinations; place Standard ACLs closest to the destination. Extended ACLs filter by source, destination, protocol, and port, so place them closest to the source to drop unwanted traffic early.'
  },
  {
    id: 'SF-B2',
    domain: 'security',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 49: Port Security Violation Modes',
    prompt: 'Which Port Security violation mode drops frames from an unauthorized MAC address, increments the violation counter, sends a Syslog/SNMP alert, and keeps the port UP?',
    options: [
      'Shutdown',
      'Restrict',
      'Protect',
      'Err-disable'
    ],
    answer: [1],
    explanation: 'Compare the three modes: `Shutdown` (default) puts the port in err-disabled, logs, and increments counter. `Restrict` keeps the port up, drops violating frames, logs/SNMP traps, and increments counter. `Protect` keeps the port up and drops violating frames silently (no log, no counter increment).',
    iosCommand: 'show port-security interface g0/1'
  },
  {
    id: 'SF-B3',
    domain: 'security',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 58: Wireless Security (WPA2 & WPA3)',
    prompt: 'Which authentication protocol replaces the vulnerable 4-way PSK handshake in WPA3-Personal to defend against offline dictionary attacks?',
    options: [
      'TKIP (Temporal Key Integrity Protocol)',
      'SAE (Simultaneous Authentication of Equals / Dragonfly)',
      'WEP (Wired Equivalent Privacy)',
      'LEAP (Lightweight Extensible Authentication Protocol)'
    ],
    answer: [1],
    explanation: 'WPA3-Personal introduces SAE (Simultaneous Authentication of Equals), providing forward secrecy and strong protection against offline brute-force/dictionary attacks even with shorter passphrases.'
  },
  {
    id: 'SF-I1',
    domain: 'security',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'DHCP Snooping Trusted vs Untrusted Ports',
    prompt: 'After enabling `ip dhcp snooping` and `ip dhcp snooping vlan 10` on an access switch, all ports default to untrusted. On which port(s) must you configure `ip dhcp snooping trust`?',
    options: [
      'Every access port connected to end-user PCs',
      'Only the uplink port(s) leading toward the legitimate DHCP server',
      'Only ports configured with PortFast',
      'No ports — DHCP Snooping trusts VLAN 10 automatically'
    ],
    answer: [1],
    explanation: 'Untrusted ports drop DHCP server messages (Offer, ACK, NAK) to stop rogue DHCP servers. You must configure `ip dhcp snooping trust` ONLY on ports leading toward the legitimate DHCP server (typically switch uplinks or the server port itself).',
    iosCommand: 'show ip dhcp snooping binding'
  },
  {
    id: 'SF-I2',
    domain: 'security',
    level: 'intermediate',
    type: 'multi',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 48: AAA (TACACS+ vs RADIUS)',
    prompt: 'Which two statements accurately describe Cisco TACACS+ compared to RADIUS? (Choose two.)',
    options: [
      'TACACS+ uses TCP port 49, whereas RADIUS uses UDP ports 1812/1813',
      'TACACS+ encrypts only the password, whereas RADIUS encrypts the entire packet',
      'TACACS+ encrypts the entire payload, whereas RADIUS encrypts only the password',
      'TACACS+ combines Authentication and Authorization into a single process',
      'TACACS+ is an open IETF standard, whereas RADIUS is Cisco proprietary'
    ],
    answer: [0, 2],
    explanation: 'TACACS+ uses TCP 49, encrypts the entire packet body (not just the password like RADIUS), and separates A, A, and A so administrators can authorize individual IOS CLI commands.'
  },
  {
    id: 'SF-I3',
    domain: 'security',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Extended ACL Syntax & Wildcard Masks',
    prompt: 'Which Extended ACL entry blocks host 192.168.10.25 from accessing web server 172.16.1.10 over HTTPS while allowing all other traffic?',
    options: [
      'access-list 101 deny tcp host 192.168.10.25 host 172.16.1.10 eq 443 (followed by permit ip any any)',
      'access-list 101 deny udp host 192.168.10.25 host 172.16.1.10 eq 443 (followed by permit ip any any)',
      'access-list 10 deny tcp host 192.168.10.25 host 172.16.1.10 eq 443',
      'access-list 101 deny ip host 192.168.10.25 eq 443 host 172.16.1.10'
    ],
    answer: [0],
    explanation: 'HTTPS uses TCP port 443. Extended numbered ACLs are 100–199 (not 10), specify `tcp` (not `ip` or `udp`), place `eq 443` after the destination host, and require an explicit `permit ip any any` at the end to override the implicit `deny any`.',
    iosCommand: 'show access-lists'
  },
  {
    id: 'SF-I4',
    domain: 'security',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 51: Dynamic ARP Inspection (DAI)',
    prompt: 'What database does Dynamic ARP Inspection (DAI) reference by default to validate IP-to-MAC bindings on untrusted switch ports?',
    options: [
      'The switch MAC address table',
      'The DHCP Snooping Binding Table',
      'The router OSPF LSDB',
      'The Port Security sticky MAC table'
    ],
    answer: [1],
    explanation: 'DAI inspects incoming ARP packets on untrusted ports and compares their sender IP and MAC addresses against the DHCP Snooping Binding Table (or configured ARP ACLs for static hosts), dropping forged ARP replies to prevent ARP spoofing / MITM attacks.',
    iosCommand: 'show ip arp inspection vlan 10'
  },
  {
    id: 'SF-A1',
    domain: 'security',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'ACL Evaluation Order & Implicit Deny',
    cli: `ip access-list extended BLOCK_TELNET
 10 permit ip 10.1.1.0 0.0.0.255 any
 20 deny tcp 10.1.1.0 0.0.0.255 any eq 23
 30 permit ip any any`,
    prompt: 'An engineer applies `BLOCK_TELNET` inbound on Gi0/0, yet users in 10.1.1.0/24 can still Telnet to remote servers. Why?',
    options: [
      'Telnet uses TCP port 22, not port 23',
      'Sequence 10 matches all IP traffic from 10.1.1.0/24 first, so sequence 20 is never reached',
      'Extended ACLs must be applied outbound, never inbound',
      'Sequence 30 overrides sequence 20 because it uses `any any`'
    ],
    answer: [1],
    explanation: 'Cisco IOS evaluates ACL entries top-down and stops at the FIRST match. Because line 10 (`permit ip 10.1.1.0 0.0.0.255 any`) matches all IP traffic including Telnet from that subnet, line 20 is never evaluated. More specific deny statements must always precede broader permit statements.',
    iosCommand: 'show access-lists BLOCK_TELNET'
  },
  {
    id: 'SF-A2',
    domain: 'security',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'IPsec Site-to-Site VPN (ESP vs AH)',
    prompt: 'Why is IPsec Encapsulating Security Payload (ESP, IP protocol 50) chosen over Authentication Header (AH, IP protocol 51) for most enterprise site-to-site VPNs?',
    options: [
      'ESP provides data confidentiality (encryption) in addition to integrity and authentication, whereas AH does not encrypt payloads',
      'AH only works over IPv6 networks',
      'ESP requires no pre-shared keys or certificates',
      'AH cannot authenticate IP headers'
    ],
    answer: [0],
    explanation: 'AH provides integrity, authentication, and anti-replay, but NO encryption (confidentiality) — and it breaks through NAT because it hashes the outer IP header. ESP provides encryption (AES), integrity (SHA), authentication, and NAT-Traversal compatibility.'
  },
  {
    id: 'SF-A3',
    domain: 'security',
    level: 'advanced',
    type: 'single',
    source: 'Keith Barker',
    studyRef: 'Non-Contiguous / Block Wildcard Masks',
    prompt: 'Which ACL address and wildcard mask pair matches ONLY the four contiguous /24 subnets 10.20.16.0/24 through 10.20.19.0/24?',
    options: [
      '10.20.16.0 0.0.3.255',
      '10.20.16.0 0.0.4.255',
      '10.20.16.0 0.0.252.255',
      '10.20.16.0 255.255.252.0'
    ],
    answer: [0],
    explanation: '10.20.16.0 through 10.20.19.255 is a /22 block (4 Class C networks). The subnet mask is 255.255.252.0; subtracting from 255.255.255.255 gives wildcard mask `0.0.3.255` (16 + 3 = 19).'
  },

  /* =========================================================
   * 6. AUTOMATION & PROGRAMMABILITY (8 questions: 3 Basic, 3 Interm, 2 Adv)
   * ========================================================= */
  {
    id: 'AP-B1',
    domain: 'automation',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 60: SDN & Control/Data/Management Planes',
    prompt: 'Which network plane is responsible for building routing tables (OSPF, BGP) and making path-selection decisions?',
    options: [
      'Data Plane (Forwarding Plane)',
      'Control Plane',
      'Management Plane',
      'Application Plane'
    ],
    answer: [1],
    explanation: 'The Control Plane runs routing/switching protocols (OSPF, STP, ARP) to populate forwarding tables. The Data Plane forwards packets/frames in hardware (CEF/ASICs). The Management Plane handles SSH, SNMP, and Syslog.'
  },
  {
    id: 'AP-B2',
    domain: 'automation',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 61: REST APIs & CRUD Operations',
    prompt: 'In a RESTful API, which HTTP method maps to the **Read** operation in CRUD?',
    options: [
      'POST',
      'GET',
      'PUT',
      'PATCH'
    ],
    answer: [1],
    explanation: 'CRUD to HTTP mapping: Create = POST, Read = GET, Update = PUT (full replacement) or PATCH (partial update), Delete = DELETE.'
  },
  {
    id: 'AP-B3',
    domain: 'automation',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 62: JSON Data Encoding',
    cli: `{
  "hostname": "R1-Core",
  "vlans": [10, 20, 30],
  "ospf_enabled": true
}`,
    prompt: 'In the JSON payload above, what data type is `"vlans": [10, 20, 30]`?',
    options: [
      'Object',
      'Array',
      'String',
      'Boolean'
    ],
    answer: [1],
    explanation: 'Square brackets `[ ... ]` denote a JSON Array (ordered list of values). Curly braces `{ ... }` denote a JSON Object (key-value pairs). `true` is a Boolean, and `"R1-Core"` is a String.'
  },
  {
    id: 'AP-I1',
    domain: 'automation',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 60: Southbound vs Northbound APIs',
    prompt: 'In an SDN architecture (such as Cisco Catalyst Center / DNA Center), what is the role of a **Northbound API**?',
    options: [
      'Communicating between the SDN controller and physical switches/routers using NETCONF or OpenFlow',
      'Allowing external applications, scripts, or IT dashboards to interact with the SDN controller (typically via REST)',
      'Forwarding user data frames between spine and leaf switches',
      'Encrypting CAPWAP tunnels between access points and controllers'
    ],
    answer: [1],
    explanation: 'Northbound APIs sit ABOVE the controller (controller <-> applications/automation scripts, usually REST/JSON). Southbound APIs sit BELOW the controller (controller <-> network devices, e.g., NETCONF, RESTCONF, SSH, OpenFlow).'
  },
  {
    id: 'AP-I2',
    domain: 'automation',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 63: Ansible, Puppet, and Chef Comparison',
    prompt: 'Which configuration management tool is **agentless**, uses a **push** model over SSH/NETCONF, and defines automation playbooks in **YAML**?',
    options: [
      'Puppet',
      'Chef',
      'Ansible',
      'SaltStack Minion'
    ],
    answer: [2],
    explanation: 'Ansible is agentless (ideal for Cisco IOS switches/routers that cannot easily run third-party agents), pushes changes over SSH/NETCONF, and uses human-readable YAML playbooks. Puppet and Chef are primarily agent-based, pull-model tools written in Ruby.'
  },
  {
    id: 'AP-I3',
    domain: 'automation',
    level: 'intermediate',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'REST API HTTP Status Codes',
    prompt: 'An automation script sends an HTTP `POST` request to Cisco Catalyst Center to create a new site, and receives HTTP status code `401`. What does this indicate?',
    options: [
      'The site was successfully created',
      'The requested URL endpoint does not exist on the server',
      'Authentication failed — the API token or credentials are missing or invalid',
      'The server encountered an internal crash while processing the request'
    ],
    answer: [2],
    explanation: 'HTTP 401 = Unauthorized (invalid or missing authentication token). 200/201 = OK/Created, 403 = Forbidden (authenticated, but lacks permission), 404 = Not Found, 500 = Internal Server Error.'
  },
  {
    id: 'AP-A1',
    domain: 'automation',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Puppet vs Chef Architecture',
    prompt: 'Which statement correctly contrasts Puppet and Chef in a network automation environment?',
    options: [
      'Puppet uses Cookbooks and Recipes; Chef uses Manifests',
      'Puppet uses Manifests over TCP 8140; Chef uses Recipes and Cookbooks over TCP 10002',
      'Both Puppet and Chef are strictly agentless and require YAML files',
      'Chef uses a push-only model via SSH; Puppet uses SNMPv3'
    ],
    answer: [1],
    explanation: 'Puppet uses Manifests (written in Puppet DSL/Ruby) with agents pulling from the Puppet Master over TCP 8140. Chef uses Recipes grouped into Cookbooks (Ruby) with agents pulling from the Chef Server. Both are agent-based pull architectures by default.'
  },
  {
    id: 'AP-A2',
    domain: 'automation',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Cisco Catalyst Center (DNA Center) vs Traditional Management',
    prompt: 'How does Cisco Catalyst Center (DNA Center) fundamentally change Day-N operations compared to traditional CLI-by-CLI device management?',
    options: [
      'It replaces all Layer 2 switches with software-only virtual routers',
      'It uses intent-based policies, centralized templates, and Assurance telemetry to provision and monitor the fabric from one controller',
      'It eliminates the need for IPv4 or IPv6 addressing in the underlay network',
      'It disables SSH on all managed devices permanently'
    ],
    answer: [1],
    explanation: 'Cisco Catalyst Center (formerly DNA Center) provides Intent-Based Networking (IBN): centralized design, policy-based provisioning, software image management (SWIM), and streaming Assurance telemetry across the campus fabric.'
  }
];

export const CCNA_QUESTIONS = [...CCNA_QUESTIONS_CORE, ...CCNA_QUESTIONS_EXTRA];

export const CCNA_FLASHCARDS = [
  {
    id: 'FC-01',
    domain: 'connectivity',
    level: 'basic',
    source: "Jeremy's IT Lab Anki",
    front: 'Administrative Distances: Connected, Static, eBGP, Internal EIGRP, OSPF, RIP',
    back: 'Connected: 0\nStatic: 1\neBGP: 20\nInternal EIGRP: 90\nOSPF: 110\nRIP: 120'
  },
  {
    id: 'FC-02',
    domain: 'services',
    level: 'basic',
    source: "Jeremy's IT Lab Anki",
    front: 'Syslog Severity Levels 0 through 7 (highest to lowest)',
    back: '0: Emergencies\n1: Alerts\n2: Critical\n3: Errors\n4: Warnings\n5: Notifications\n6: Informational\n7: Debugging'
  },
  {
    id: 'FC-03',
    domain: 'fundamentals',
    level: 'basic',
    source: "Jeremy's IT Lab Anki",
    front: 'Well-Known Ports: FTP, SSH, Telnet, SMTP, DNS, DHCP, TFTP, HTTP, HTTPS, SNMP',
    back: 'FTP: TCP 20/21 | SSH: TCP 22 | Telnet: TCP 23\nSMTP: TCP 25 | DNS: UDP/TCP 53 | DHCP: UDP 67/68\nTFTP: UDP 69 | HTTP: TCP 80 | HTTPS: TCP 443\nSNMP: UDP 161/162'
  },
  {
    id: 'FC-04',
    domain: 'access',
    level: 'basic',
    source: 'Cisco Packet Tracer',
    front: 'IOS commands to configure an access port in VLAN 20 with Voice VLAN 30',
    back: 'interface g0/1\n switchport mode access\n switchport access vlan 20\n switchport voice vlan 30'
  },
  {
    id: 'FC-05',
    domain: 'access',
    level: 'intermediate',
    source: 'Cisco Packet Tracer',
    front: 'IOS commands to configure an 802.1Q trunk with Native VLAN 99 and allow VLANs 10, 20, 99',
    back: 'interface g0/24\n switchport trunk encapsulation dot1q\n switchport mode trunk\n switchport trunk native vlan 99\n switchport trunk allowed vlan 10,20,99'
  },
  {
    id: 'FC-06',
    domain: 'access',
    level: 'intermediate',
    source: "Jeremy's IT Lab Anki",
    front: 'STP Root Bridge & Root Port Election Order',
    back: '1. Root Bridge: Lowest Bridge ID (Priority + SysID + MAC)\n2. Root Port: Lowest Root Path Cost\n3. Tie-breaker 1: Lowest Upstream (Sender) Bridge ID\n4. Tie-breaker 2: Lowest Upstream (Sender) Port ID'
  },
  {
    id: 'FC-07',
    domain: 'access',
    level: 'intermediate',
    source: "Jeremy's IT Lab Anki",
    front: 'EtherChannel Negotiation Modes: LACP vs PAgP vs Static',
    back: 'LACP (IEEE 802.3ad): active + active, or active + passive\nPAgP (Cisco): desirable + desirable, or desirable + auto\nStatic: on + on (no negotiation protocol)'
  },
  {
    id: 'FC-08',
    domain: 'connectivity',
    level: 'intermediate',
    source: 'Cisco Packet Tracer',
    front: 'IOS commands to enable OSPFv2 directly on an interface in Area 0',
    back: 'router ospf 1\n router-id 1.1.1.1\ninterface g0/0\n ip ospf 1 area 0'
  },
  {
    id: 'FC-09',
    domain: 'connectivity',
    level: 'advanced',
    source: "Jeremy's IT Lab Anki",
    front: 'OSPF 7 Neighbor States (in order)',
    back: 'Down -> Init -> 2-Way -> ExStart -> Exchange -> Loading -> Full\n(Attempt occurs only on NBMA networks)'
  },
  {
    id: 'FC-10',
    domain: 'connectivity',
    level: 'intermediate',
    source: 'Cisco Packet Tracer',
    front: 'IOS commands to configure HSRPv2 Group 10 with priority 110 and preemption',
    back: 'interface g0/0\n standby version 2\n standby 10 ip 192.168.10.1\n standby 10 priority 110\n standby 10 preempt'
  },
  {
    id: 'FC-11',
    domain: 'services',
    level: 'intermediate',
    source: 'Cisco Packet Tracer',
    front: 'IOS commands to configure PAT (NAT Overload) using the outside interface IP',
    back: 'access-list 1 permit 192.168.10.0 0.0.0.255\ninterface g0/0\n ip nat inside\ninterface g0/1\n ip nat outside\nip nat inside source list 1 interface g0/1 overload'
  },
  {
    id: 'FC-12',
    domain: 'security',
    level: 'intermediate',
    source: 'Cisco Packet Tracer',
    front: 'IOS commands to enable Port Security with max 2 sticky MACs and Restrict mode',
    back: 'interface g0/1\n switchport mode access\n switchport port-security\n switchport port-security maximum 2\n switchport port-security mac-address sticky\n switchport port-security violation restrict'
  },
  {
    id: 'FC-13',
    domain: 'security',
    level: 'intermediate',
    source: 'Cisco Packet Tracer',
    front: 'IOS commands to enable DHCP Snooping & Dynamic ARP Inspection on VLAN 10',
    back: 'ip dhcp snooping\nip dhcp snooping vlan 10\nno ip dhcp snooping information option\nip arp inspection vlan 10\ninterface g0/24\n ip dhcp snooping trust\n ip arp inspection trust'
  },
  {
    id: 'FC-14',
    domain: 'fundamentals',
    level: 'basic',
    source: 'Keith Barker',
    front: 'IPv6 Address Prefixes: Global Unicast, Unique Local, Link-Local, Multicast',
    back: 'Global Unicast: 2000::/3 (commonly 2001::)\nUnique Local (ULA): FC00::/7 (FD00::/8 in practice)\nLink-Local: FE80::/10\nMulticast: FF00::/8'
  },
  {
    id: 'FC-15',
    domain: 'automation',
    level: 'intermediate',
    source: "Jeremy's IT Lab Anki",
    front: 'Automation Tools Quick Matrix: Ansible vs Puppet vs Chef',
    back: 'Ansible: Agentless | Push | SSH/NETCONF | YAML | Python\nPuppet: Agent-based | Pull (TCP 8140) | Manifests | Ruby\nChef: Agent-based | Pull | Recipes & Cookbooks | Ruby'
  },
  {
    id: 'FC-16',
    domain: 'fundamentals',
    level: 'intermediate',
    source: 'NetworkChuck',
    front: 'Quick CIDR /24 to /30 Usable Hosts Cheat Sheet',
    back: '/24 = 254 | /25 = 126 | /26 = 62\n/27 = 30  | /28 = 14  | /29 = 6\n/30 = 2 (point-to-point links)'
  }
];
