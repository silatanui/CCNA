/* Additional 60 CCNA 200-301 (v1.1) Questions — Expanding Bank to 120 Questions */

export const CCNA_QUESTIONS_EXTRA = [
  /* =========================================================
   * 1. NETWORK FUNDAMENTALS (+10 -> 20 total)
   * ========================================================= */
  {
    id: 'NF-B5',
    domain: 'fundamentals',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 1: Network Devices & Collision/Broadcast Domains',
    prompt: 'How do a Layer 2 switch and a Layer 3 router differ in how they segment collision and broadcast domains?',
    options: [
      'A switch creates one collision domain per port and one broadcast domain per VLAN; a router separates both collision and broadcast domains per interface',
      'A switch separates broadcast domains per port; a router forwards broadcasts out all interfaces by default',
      'Both switches and routers place all connected ports into a single collision domain',
      'A router separates collision domains only, while a switch separates broadcast domains only'
    ],
    answer: [0],
    explanation: 'Every switch port is its own collision domain (eliminating collisions in full-duplex), while all ports in the same VLAN share one broadcast domain. Each router interface terminates both a collision domain and a broadcast domain.'
  },
  {
    id: 'NF-B6',
    domain: 'fundamentals',
    level: 'basic',
    type: 'single',
    source: 'NetworkChuck',
    studyRef: 'TCP 3-Way Handshake',
    prompt: 'What is the exact sequence of TCP flags exchanged during a normal TCP 3-way handshake?',
    options: [
      'SYN, ACK, SYN-ACK',
      'SYN, SYN-ACK, ACK',
      'SYN-ACK, SYN, FIN',
      'ACK, SYN, RST'
    ],
    answer: [1],
    explanation: 'The client sends SYN, the server replies with SYN-ACK, and the client completes the connection with ACK. FIN/ACK gracefully closes a session, while RST abruptly terminates it.'
  },
  {
    id: 'NF-B7',
    domain: 'fundamentals',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 55: Wireless Fundamentals (2.4 GHz Channels)',
    prompt: 'Which three 2.4 GHz Wi-Fi channels are non-overlapping in North America?',
    options: [
      'Channels 1, 5, and 9',
      'Channels 1, 6, and 11',
      'Channels 2, 7, and 12',
      'Channels 3, 6, and 9'
    ],
    answer: [1],
    explanation: 'Each 2.4 GHz channel is 22 MHz wide with centers 5 MHz apart, so only channels 1, 6, and 11 do not overlap in the 1–11 regulatory domain.'
  },
  {
    id: 'NF-B8',
    domain: 'fundamentals',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 5: Ethernet Frame Structure',
    prompt: 'What is the size of a standard Ethernet MAC address, and how is it split between OUI and device identifier?',
    options: [
      '32 bits: 16-bit OUI and 16-bit vendor-assigned ID',
      '48 bits: 24-bit OUI (Organizationally Unique Identifier) and 24-bit vendor-assigned ID',
      '64 bits: 32-bit OUI and 32-bit interface ID',
      '128 bits: 64-bit network prefix and 64-bit host ID'
    ],
    answer: [1],
    explanation: 'Ethernet MAC addresses are 48 bits (12 hexadecimal characters): the first 24 bits identify the manufacturer (OUI) and the last 24 bits are uniquely assigned by the vendor.'
  },
  {
    id: 'NF-I4',
    domain: 'fundamentals',
    level: 'intermediate',
    type: 'single',
    source: 'Keith Barker',
    studyRef: 'IPv4 APIPA & Loopback Special Ranges',
    prompt: 'A Windows PC configured for DHCP shows an IPv4 address of 169.254.42.19/16. What does this indicate?',
    options: [
      'The PC received a valid RFC 1918 private lease from a backup DHCP server',
      'The PC failed to reach a DHCP server and self-assigned an APIPA link-local address',
      'The PC interface is administratively shut down',
      'The PC is using a Carrier-Grade NAT address from the ISP'
    ],
    answer: [1],
    explanation: '169.254.0.0/16 (RFC 3927) is the Automatic Private IP Addressing (APIPA) link-local range. Hosts assign themselves an address here when DHCP Discover requests receive no Offer.'
  },
  {
    id: 'NF-I5',
    domain: 'fundamentals',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 32: IPv6 Neighbor Discovery Protocol (NDP)',
    prompt: 'Which protocol replaces IPv4 ARP in IPv6 to resolve a Layer 3 address to a Layer 2 MAC address?',
    options: [
      'ICMPv6 Neighbor Discovery Protocol (Neighbor Solicitation & Neighbor Advertisement)',
      'DHCPv6 Stateless Address Resolution',
      'IGMPv3 Multicast Listener',
      'Reverse ARP (RARP)'
    ],
    answer: [0],
    explanation: 'IPv6 has no broadcasts and no ARP. Instead, ICMPv6 NDP uses Neighbor Solicitation (NS, Type 135) sent to the solicited-node multicast address and Neighbor Advertisement (NA, Type 136) to resolve link-layer MAC addresses.',
    iosCommand: 'show ipv6 neighbors'
  },
  {
    id: 'NF-I6',
    domain: 'fundamentals',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 12: Power over Ethernet (PoE)',
    prompt: 'What is the maximum power delivered per port by IEEE 802.3at (PoE+) at the power sourcing equipment (PSE)?',
    options: [
      '15.4 W',
      '30 W',
      '60 W',
      '90 W'
    ],
    answer: [1],
    explanation: 'IEEE 802.3af (PoE) provides up to 15.4 W, IEEE 802.3at (PoE+) provides up to 30 W, Cisco UPOE / 802.3bt Type 3 provides 60 W, and 802.3bt Type 4 provides up to 90–100 W.',
    iosCommand: 'show power inline'
  },
  {
    id: 'NF-A4',
    domain: 'fundamentals',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'IPv6 Solicited-Node Multicast Address',
    prompt: 'What is the IPv6 solicited-node multicast address for a host with Global Unicast address `2001:db8:acad:1::1234:5678`?',
    options: [
      'ff02::1',
      'ff02::1:ff34:5678',
      'ff02::1:ff12:3456',
      'ff02::2:ff34:5678'
    ],
    answer: [1],
    explanation: 'The solicited-node multicast address is formed by taking the prefix `ff02::1:ff00:0000/104` and appending the last 24 bits (last 6 hex digits) of the unicast address (`34:5678`), resulting in `ff02::1:ff34:5678`.'
  },
  {
    id: 'NF-A5',
    domain: 'fundamentals',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Virtualization: Type 1 vs Type 2 Hypervisors & vSwitches',
    prompt: 'Which statement accurately describes a Type 1 (bare-metal) hypervisor in an enterprise data center?',
    options: [
      'It installs on top of a host operating system like Windows or macOS',
      'It runs directly on the physical server hardware without an underlying general-purpose OS',
      'It cannot connect virtual machines to external VLANs through a virtual switch',
      'It requires every VM to share the same physical MAC address on the NIC'
    ],
    answer: [1],
    explanation: 'Type 1 hypervisors (e.g., VMware ESXi, KVM, Microsoft Hyper-V) run directly on bare-metal server hardware for higher efficiency and lower latency, connecting VMs to physical VLAN trunks via a vSwitch.'
  },
  {
    id: 'NF-A6',
    domain: 'fundamentals',
    level: 'advanced',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Interface Error Counters (Runts, Giants, CRC)',
    cli: `SW1# show interfaces Gi0/24
  542891 packets input, 412008912 bytes
  0 runts, 0 giants, 0 throttles
  384 input errors, 384 CRC, 0 frame, 0 overrun, 0 ignored`,
    prompt: 'The `show interfaces Gi0/24` output shows incrementing input errors and CRC errors with zero collisions on a full-duplex link. What is the most probable cause?',
    options: [
      'An ACL applied inbound on Gi0/24 is dropping packets',
      'A damaged copper/fiber cable, dirty fiber connector, or failing transceiver causing physical-layer corruption',
      'The connected host has an incorrect default gateway',
      'Spanning Tree is blocking Gi0/24'
    ],
    answer: [1],
    explanation: 'CRC (Cyclic Redundancy Check) errors indicate frames arrived with a failed FCS checksum — almost always caused by Layer 1 issues (bad patch cable, EMI, dirty fiber ferrule, or faulty SFP). ACL drops and STP blocking never increment CRC errors.'
  },

  /* =========================================================
   * 2. NETWORK ACCESS (+10 -> 20 total)
   * ========================================================= */
  {
    id: 'NA-B4',
    domain: 'access',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 16: Normal vs Extended VLAN Ranges',
    prompt: 'Which VLAN ID range represents the **normal-range VLANs** stored in `vlan.dat` on a Cisco Catalyst switch?',
    options: [
      '1 to 1005',
      '1006 to 4094',
      '0 to 4095',
      '2 to 1001'
    ],
    answer: [0],
    explanation: 'Normal-range VLANs are 1–1005 (1002–1005 are reserved for legacy Token Ring/FDDI). Extended-range VLANs are 1006–4094 and require VTP transparent or off mode (or VTPv3). VLANs 0 and 4095 are reserved.'
  },
  {
    id: 'NA-B5',
    domain: 'access',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 20: STP Port Cost Values (IEEE 802.1D)',
    prompt: 'In standard IEEE 802.1D Spanning Tree, what is the default STP port cost of a 1 Gbps (GigabitEthernet) link?',
    options: [
      '2',
      '4',
      '19',
      '100'
    ],
    answer: [1],
    explanation: 'Short-path (802.1D) STP costs: 10 Mbps = 100, 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2.'
  },
  {
    id: 'NA-B6',
    domain: 'access',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 57: Cisco AP Operational Modes',
    prompt: 'Which Cisco Lightweight AP mode allows an AP at a remote branch office to locally switch client traffic onto the branch VLAN if the WAN link to the central WLC goes down?',
    options: [
      'Local mode',
      'FlexConnect mode',
      'Monitor mode',
      'Sniffer mode'
    ],
    answer: [1],
    explanation: 'FlexConnect (formerly H-REAP) enables branch-office APs to switch traffic locally and survive WAN outages to the central WLC. Monitor mode only scans for rogue APs/IDS; Local mode tunnels all traffic back to the WLC.'
  },
  {
    id: 'NA-I5',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Adding a VLAN to an Existing Trunk Safely',
    prompt: 'Trunk interface Gi0/1 currently allows VLANs 10 and 20. Which command adds VLAN 30 WITHOUT removing VLANs 10 and 20?',
    options: [
      'switchport trunk allowed vlan 30',
      'switchport trunk allowed vlan add 30',
      'switchport trunk allowed vlan except 30',
      'switchport access vlan add 30'
    ],
    answer: [1],
    explanation: 'Entering `switchport trunk allowed vlan 30` OVERWRITES the entire allowed list and drops VLANs 10 and 20 (a classic production outage!). Always use the `add` keyword: `switchport trunk allowed vlan add 30`.',
    iosCommand: 'show interfaces trunk'
  },
  {
    id: 'NA-I6',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 22: Configuring STP Root Bridge Primary',
    prompt: 'What does the command `spanning-tree vlan 10 root primary` actually configure on a switch if the current root bridge for VLAN 10 has priority 32768?',
    options: [
      'Sets the switch priority for VLAN 10 to 0',
      'Sets the switch priority for VLAN 10 to 24576',
      'Sets the switch priority for VLAN 10 to 28672',
      'Disables STP on VLAN 10 so the switch always forwards'
    ],
    answer: [1],
    explanation: '`root primary` is a macro: if the current root has priority > 24576 (like default 32768), IOS sets this switch to 24576. If the current root is already <= 24576, IOS sets this switch to 4096 less than the current root. `root secondary` sets priority to 28672.'
  },
  {
    id: 'NA-I7',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Layer 3 EtherChannel Configuration',
    prompt: 'Which command must be entered on the physical member interfaces BEFORE creating a Layer 3 routed EtherChannel (`interface Port-channel 1`)?',
    options: [
      'switchport mode trunk',
      'no switchport',
      'ip routing',
      'channel-group 1 mode on passive'
    ],
    answer: [1],
    explanation: 'To build a Layer 3 EtherChannel on a multilayer switch, convert the member interfaces to routed ports using `no switchport` before assigning `channel-group 1 mode active`, and configure the IP address on `interface Port-channel 1` (never on the physical members).'
  },
  {
    id: 'NA-I8',
    domain: 'access',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 18: Voice VLAN Configuration',
    prompt: 'A Cisco IP phone connects to switch port Fa0/5, and a PC plugs into the back of the IP phone. How should Fa0/5 be configured?',
    options: [
      'Configure Fa0/5 as an 802.1Q trunk carrying all VLANs',
      'Configure Fa0/5 as an access port with `switchport access vlan <data>` and `switchport voice vlan <voice>`',
      'Configure Fa0/5 as a routed port with two IP addresses',
      'Configure Fa0/5 in `dynamic desirable` mode'
    ],
    answer: [1],
    explanation: 'An access port with a Voice VLAN (`switchport voice vlan`) behaves like a special mini-trunk: PC data frames arrive untagged in the access VLAN, while the IP phone tags its VoIP frames with the voice VLAN ID (learned via CDP/LLDP-MED).'
  },
  {
    id: 'NA-A4',
    domain: 'access',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'STP Root Guard vs BPDU Guard',
    prompt: 'When should an engineer deploy **STP Root Guard** instead of **BPDU Guard**?',
    options: [
      'On access ports connected to end-user PCs where no BPDUs should ever arrive',
      'On distribution switch ports connecting to downstream switches where BPDUs are expected, but no downstream switch should ever become the Root Bridge',
      'On EtherChannel uplinks leading directly to the Root Bridge',
      'Only on router subinterfaces'
    ],
    answer: [1],
    explanation: 'BPDU Guard err-disables a port on ANY BPDU (ideal for PortFast access ports). Root Guard allows normal BPDUs from downstream switches, but places the port into `root-inconsistent` (blocking) state if a **superior BPDU** tries to hijack the Root Bridge role, and auto-recovers once superior BPDUs stop.',
    iosCommand: 'spanning-tree guard root'
  },
  {
    id: 'NA-A5',
    domain: 'access',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'RSTP Alternate vs Backup Port Roles',
    prompt: 'In RSTP (802.1w), what is the difference between an **Alternate** port and a **Backup** port?',
    options: [
      'An Alternate port is a redundant path to the Root Bridge via another switch; a Backup port is a redundant designated port on a shared segment (hub) connected to the same switch',
      'An Alternate port forwards traffic; a Backup port discards traffic',
      'Backup ports exist only on the Root Bridge; Alternate ports exist only on Layer 3 switches',
      'There is no difference; Cisco uses the terms interchangeably'
    ],
    answer: [0],
    explanation: 'In RSTP, an **Alternate** port receives superior BPDUs from ANOTHER switch (backup for the Root Port). A **Backup** port receives superior BPDUs from the SAME switch on a shared collision segment (backup for a Designated Port).'
  },
  {
    id: 'NA-A6',
    domain: 'access',
    level: 'advanced',
    type: 'multi',
    source: 'Boson ExSim',
    studyRef: 'EtherChannel Load-Balancing & Misconfiguration Checks',
    prompt: 'Which two interface parameters MUST match across all physical member ports in a Layer 2 EtherChannel bundle? (Choose two.)',
    options: [
      'Speed and duplex',
      'Port description',
      'Allowed VLANs and native VLAN (for trunks)',
      'MAC address',
      'CDP enabled state'
    ],
    answer: [0, 2],
    explanation: 'EtherChannel member ports must match speed, duplex, switchport mode (access vs trunk), access VLAN (or trunk allowed/native VLANs), and STP cost/priority. Descriptions and MAC addresses do not need to match.'
  },

  /* =========================================================
   * 3. IP CONNECTIVITY (+10 -> 22 total)
   * ========================================================= */
  {
    id: 'IC-B5',
    domain: 'connectivity',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 26: OSPF Default Hello & Dead Timers',
    prompt: 'What are the default OSPFv2 Hello and Dead intervals on an Ethernet (broadcast) network?',
    options: [
      'Hello 5 seconds, Dead 15 seconds',
      'Hello 10 seconds, Dead 40 seconds',
      'Hello 30 seconds, Dead 120 seconds',
      'Hello 30 seconds, Dead 180 seconds'
    ],
    answer: [1],
    explanation: 'On broadcast and point-to-point networks, OSPF defaults to Hello = 10 s and Dead = 40 s (4× Hello). On NBMA networks, defaults are 30 s and 120 s.'
  },
  {
    id: 'IC-B6',
    domain: 'connectivity',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 24: Routing Table Code Letters',
    cli: `R1# show ip route
C    192.168.10.0/24 is directly connected, GigabitEthernet0/0
L    192.168.10.1/32 is directly connected, GigabitEthernet0/0`,
    prompt: 'What does the `L` route (`192.168.10.1/32`) in the Cisco IOS routing table represent?',
    options: [
      'A route learned via Link-State OSPF',
      'A Local host route for the exact IPv4 address configured on the router interface itself',
      'A loopback route advertised by a neighbor',
      'A legacy RIP route'
    ],
    answer: [1],
    explanation: 'Cisco IOS 15+ automatically installs a `/32` Local (`L`) route for every active interface IP address so the router efficiently recognizes packets destined directly to itself.'
  },
  {
    id: 'IC-B7',
    domain: 'connectivity',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 35: HSRP Default Priority & Preemption',
    prompt: 'What is the default HSRP priority on a Cisco router interface, and is preemption enabled by default?',
    options: [
      'Priority 100; preemption is disabled by default',
      'Priority 100; preemption is enabled by default',
      'Priority 110; preemption is enabled by default',
      'Priority 255; preemption is disabled by default'
    ],
    answer: [0],
    explanation: 'HSRP defaults to priority 100 (highest priority wins Active) and preemption DISABLED. You must explicitly configure `standby <group> preempt` if you want a higher-priority router to reclaim Active after recovering.'
  },
  {
    id: 'IC-I5',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'OSPF Passive Interface Configuration',
    prompt: 'Why should an engineer configure `passive-interface GigabitEthernet0/0` under `router ospf 1` on a LAN interface facing only end-user PCs?',
    options: [
      'It stops OSPF from advertising the 192.168.10.0/24 subnet to other routers',
      'It suppresses OSPF Hello packets on that LAN while still advertising the interface subnet into OSPF',
      'It shuts down the interface administratively',
      'It lowers the OSPF cost of Gi0/0 to 1'
    ],
    answer: [1],
    explanation: '`passive-interface` prevents OSPF from sending/receiving Hellos on a user-facing LAN (saving bandwidth and preventing rogue OSPF neighbors) while continuing to advertise that interface network to valid OSPF neighbors.',
    iosCommand: 'show ip protocols'
  },
  {
    id: 'IC-I6',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'OSPF Default Route Propagation',
    prompt: 'R1 has a static default route to the ISP (`ip route 0.0.0.0 0.0.0.0 203.0.113.1`). Which OSPF command advertises this default route to all other OSPF routers in the domain?',
    options: [
      'network 0.0.0.0 0.0.0.0 area 0',
      'default-information originate',
      'redistribute default-route',
      'ip ospf default-gateway'
    ],
    answer: [1],
    explanation: '`default-information originate` under `router ospf` injects a Type 5 External (`O*E2 0.0.0.0/0`) default route into OSPF if R1 already has a default route in its RIB. Adding `always` advertises it even without a local default route.'
  },
  {
    id: 'IC-I7',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 28: OSPF Network Types (Point-to-Point vs Broadcast)',
    prompt: 'Two routers are directly connected via an Ethernet link. What happens when you configure `ip ospf network point-to-point` on both interfaces?',
    options: [
      'OSPF stops using multicast 224.0.0.5',
      'OSPF skips the DR/BDR election, speeding up adjacency formation to FULL',
      'OSPF changes the Hello timer to 30 seconds',
      'OSPF disables authentication on the link'
    ],
    answer: [1],
    explanation: 'On a direct two-router Ethernet link, DR/BDR election is unnecessary overhead (up to 40-second wait timer). Setting `ip ospf network point-to-point` skips DR/BDR election and moves straight to FULL.'
  },
  {
    id: 'IC-I8',
    domain: 'connectivity',
    level: 'intermediate',
    type: 'single',
    source: 'Keith Barker',
    studyRef: 'Layer 3 Switch SVI Inter-VLAN Routing',
    prompt: 'A multilayer switch has `interface Vlan 10` and `interface Vlan 20` configured with IP addresses and `no shutdown`, yet hosts in VLAN 10 cannot ping VLAN 20. Which global command is most likely missing?',
    options: [
      'ip default-gateway',
      'ip routing',
      'spanning-tree routing enable',
      'vlan routing enable'
    ],
    answer: [1],
    explanation: 'Many Cisco Layer 3 switches ship with Layer 3 IP routing disabled by default. Enabling `ip routing` in global configuration mode activates inter-VLAN routing between SVIs.',
    iosCommand: 'ip routing'
  },
  {
    id: 'IC-A5',
    domain: 'connectivity',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'OSPF DR/BDR Election & Non-Preemption',
    prompt: 'On a shared Ethernet segment, R1 (Router ID 1.1.1.1, priority 1) is already elected DR and R2 (Router ID 2.2.2.2, priority 1) is BDR. R3 joins the segment with Router ID 3.3.3.3 and `ip ospf priority 200`. What role does R3 take immediately?',
    options: [
      'DR, immediately preempting R1',
      'BDR, immediately preempting R2',
      'DROTHER, because OSPF DR/BDR election is non-preemptive',
      'EXSTART until R1 is rebooted'
    ],
    answer: [2],
    explanation: 'OSPF DR/BDR election is **non-preemptive** to avoid destabilizing the segment. R3 becomes DROTHER even with priority 200 until the current DR or BDR fails (or `clear ip ospf process` is run).'
  },
  {
    id: 'IC-A6',
    domain: 'connectivity',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'OSPF Equal-Cost Multi-Path (ECMP)',
    cli: `R1# show ip route ospf
O    10.50.0.0/24 [110/20] via 10.0.12.2, 00:14:22, Gi0/0
                  [110/20] via 10.0.13.3, 00:14:22, Gi0/1`,
    prompt: 'Why does R1 have TWO OSPF paths installed for 10.50.0.0/24, and how does Cisco IOS forward traffic to that subnet?',
    options: [
      'Gi0/1 is a passive backup used only if Gi0/0 fails',
      'Both paths have identical OSPF metric (20), so R1 performs Equal-Cost Multi-Path (ECMP) load balancing (up to 4 paths by default)',
      'OSPF automatically performs unequal-cost load balancing across all links',
      'The routing table is corrupted due to a duplicate Router ID'
    ],
    answer: [1],
    explanation: 'When multiple OSPF routes to the same prefix have the exact same lowest total cost (20 here), IOS installs up to `maximum-paths 4` by default and load-balances traffic across them using CEF.'
  },
  {
    id: 'IC-A7',
    domain: 'connectivity',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Summary Route Calculation (Supernetting)',
    prompt: 'Which single summary route most tightly summarizes the four subnets 172.16.8.0/24, 172.16.9.0/24, 172.16.10.0/24, and 172.16.11.0/24?',
    options: [
      '172.16.8.0/21',
      '172.16.8.0/22',
      '172.16.0.0/20',
      '172.16.8.0/23'
    ],
    answer: [1],
    explanation: 'In binary, 8 = `00001000`, 9 = `00001001`, 10 = `00001010`, 11 = `00001011`. The first 6 bits of the third octet match (16 + 6 = /22), covering exactly 172.16.8.0 through 172.16.11.255.'
  },

  /* =========================================================
   * 4. IP SERVICES (+10 -> 20 total)
   * ========================================================= */
  {
    id: 'IS-B4',
    domain: 'services',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 39: DNS Record Types',
    prompt: 'Which DNS resource record maps a domain name (such as `lab.example.com`) to an IPv6 address?',
    options: [
      'A record',
      'AAAA record',
      'CNAME record',
      'PTR record'
    ],
    answer: [1],
    explanation: 'An `A` record maps a hostname to a 32-bit IPv4 address; an `AAAA` (quad-A) record maps a hostname to a 128-bit IPv6 address. `PTR` maps an IP back to a name, and `CNAME` creates an alias.'
  },
  {
    id: 'IS-B5',
    domain: 'services',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 45: FTP vs TFTP',
    prompt: 'Which statement correctly contrasts FTP and TFTP when backing up Cisco IOS configurations?',
    options: [
      'TFTP uses TCP port 21 and requires username/password authentication; FTP uses UDP port 69',
      'FTP uses TCP ports 20/21 and supports authentication; TFTP uses UDP port 69 with no authentication',
      'Both FTP and TFTP encrypt all file transfers with AES by default',
      'TFTP is only supported over IPv6'
    ],
    answer: [1],
    explanation: 'FTP uses reliable TCP (port 21 control, port 20 data) with authentication. TFTP is lightweight over UDP 69 with no authentication. Neither encrypts traffic (use SFTP/SCP for encrypted transfers).'
  },
  {
    id: 'IS-B6',
    domain: 'services',
    level: 'basic',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Cisco IOS DHCP Server Excluded Addresses',
    prompt: 'You configure a Cisco router as a DHCP server for 192.168.10.0/24. Which global command prevents the router from leasing out 192.168.10.1 through 192.168.10.10?',
    options: [
      'ip dhcp pool exclude 192.168.10.1 192.168.10.10',
      'ip dhcp excluded-address 192.168.10.1 192.168.10.10',
      'network 192.168.10.11 255.255.255.0',
      'no ip dhcp lease 192.168.10.1 192.168.10.10'
    ],
    answer: [1],
    explanation: '`ip dhcp excluded-address <low-ip> <high-ip>` is entered in global configuration mode (not inside the DHCP pool) to reserve gateway, switch, and server static IPs.',
    iosCommand: 'show ip dhcp binding'
  },
  {
    id: 'IS-I5',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 43: SNMP Trap vs Inform',
    prompt: 'What is the key difference between an SNMP **Trap** and an SNMP **Inform** message?',
    options: [
      'Traps are sent by the NMS to the agent; Informs are sent by the agent to the NMS',
      'Informs require an acknowledgement from the NMS and are retransmitted if lost; Traps are unacknowledged',
      'Traps are encrypted; Informs are always plaintext',
      'Informs use TCP port 161; Traps use ICMP'
    ],
    answer: [1],
    explanation: 'Both Traps and Informs are unsolicited alerts sent by an SNMP agent to UDP port 162 on the NMS, but SNMPv2c/v3 **Informs** require a response acknowledgement for reliability.'
  },
  {
    id: 'IS-I6',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Static NAT Configuration for an Internal Web Server',
    prompt: 'Which Cisco IOS command creates a static one-to-one NAT mapping so internal server 192.168.1.50 is reachable from the internet at public IP 203.0.113.50?',
    options: [
      'ip nat inside source static 192.168.1.50 203.0.113.50',
      'ip nat outside source static 192.168.1.50 203.0.113.50',
      'ip nat inside source static 203.0.113.50 192.168.1.50',
      'ip nat pool WEB 192.168.1.50 203.0.113.50'
    ],
    answer: [0],
    explanation: 'Static NAT syntax is `ip nat inside source static <inside-local> <inside-global>`. Here `192.168.1.50` is the inside local IP and `203.0.113.50` is the inside global public IP.',
    iosCommand: 'show ip nat translations'
  },
  {
    id: 'IS-I7',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 42: Syslog Logging Destinations & Timestamps',
    prompt: 'When connected to a Cisco router via SSH (VTY line), real-time Syslog messages do not appear in your terminal by default. Which privileged EXEC command displays them in your current SSH session?',
    options: [
      'logging console',
      'terminal monitor',
      'logging buffered 4096',
      'service timestamps log datetime msec'
    ],
    answer: [1],
    explanation: 'Console connections display Syslog automatically (`logging console`), whereas VTY (SSH/Telnet) sessions require `terminal monitor` in privileged EXEC mode to view live log messages.'
  },
  {
    id: 'IS-I8',
    domain: 'services',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 41: NTP Master & Client Configuration',
    prompt: 'An isolated lab network has no internet access. Which command configures R1 to act as an authoritative NTP clock source at Stratum 4 for internal switches?',
    options: [
      'ntp server 127.0.0.1 stratum 4',
      'ntp master 4',
      'clock set stratum 4',
      'ntp peer 4'
    ],
    answer: [1],
    explanation: '`ntp master 4` configures the Cisco router to serve its internal hardware/software clock as an NTP reference at Stratum 4 (default stratum if omitted is 8).',
    iosCommand: 'show ntp associations'
  },
  {
    id: 'IS-A4',
    domain: 'services',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'QoS Trust Boundaries & Layer 2 CoS vs Layer 3 DSCP',
    prompt: 'Why is DSCP preferred over 802.1p Class of Service (CoS) for end-to-end enterprise QoS across a routed campus and WAN?',
    options: [
      'CoS only exists inside an 802.1Q VLAN tag and is stripped at Layer 3 router hops, whereas DSCP resides in the IP header and persists end-to-end',
      'CoS supports 64 values while DSCP only supports 8 values',
      'DSCP automatically encrypts voice traffic',
      'CoS cannot be used on Cisco Catalyst switches'
    ],
    answer: [0],
    explanation: 'CoS is a 3-bit field (0–7) inside the 802.1Q Ethernet header, so it disappears on untagged links and whenever a router strips the Layer 2 header. DSCP is a 6-bit field (0–63) inside the IPv4/IPv6 header and survives across routers.'
  },
  {
    id: 'IS-A5',
    domain: 'services',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'QoS Congestion Avoidance (WRED)',
    prompt: 'How does Weighted Random Early Detection (WRED) prevent TCP Global Synchronization on a congested router interface?',
    options: [
      'By dropping all packets simultaneously once the output queue reaches 100% full (Tail Drop)',
      'By randomly dropping lower-priority TCP packets before the queue fills completely, causing individual flows to back off gradually',
      'By blocking UDP traffic whenever TCP traffic is present',
      'By doubling the interface bandwidth dynamically'
    ],
    answer: [1],
    explanation: 'Tail Drop discards packets from many TCP sessions at once when a queue fills, causing all senders to throttle down and ramp up together (TCP Global Synchronization). WRED proactively drops packets selectively based on DSCP/IP Precedence before the queue is full.'
  },
  {
    id: 'IS-A6',
    domain: 'services',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'NAT Translation Table Analysis',
    cli: `R1# show ip nat translations
Pro Inside global      Inside local       Outside local      Outside global
tcp 198.51.100.2:1024  10.1.1.15:50122    93.184.216.34:443  93.184.216.34:443
tcp 198.51.100.2:1025  10.1.1.22:49811    93.184.216.34:443  93.184.216.34:443`,
    prompt: 'Based on the `show ip nat translations` output, which NAT type is active on R1?',
    options: [
      'Static NAT',
      'Dynamic NAT without overload',
      'PAT (Port Address Translation / NAT Overload)',
      'NAT64'
    ],
    answer: [2],
    explanation: 'Two different internal hosts (`10.1.1.15` and `10.1.1.22`) are sharing the exact same Inside Global public IP (`198.51.100.2`) differentiated by unique translated TCP source ports (`:1024` and `:1025`). That is PAT / NAT Overload.'
  },

  /* =========================================================
   * 5. SECURITY FUNDAMENTALS (+10 -> 20 total)
   * ========================================================= */
  {
    id: 'SF-B4',
    domain: 'security',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 46: Security Concepts (CIA Triad & Defense in Depth)',
    prompt: 'Which security principle ensures that data has NOT been altered or tampered with in transit (typically verified using SHA-256 hashing)?',
    options: [
      'Confidentiality',
      'Integrity',
      'Availability',
      'Non-repudiation'
    ],
    answer: [1],
    explanation: 'Confidentiality = encryption (AES); Integrity = hashing/HMAC (SHA-256) proving data was not modified; Availability = redundancy (HSRP, EtherChannel, backups) keeping systems reachable.'
  },
  {
    id: 'SF-B5',
    domain: 'security',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 47: Cisco IOS Password Encryption',
    prompt: 'Why should an administrator configure `enable secret` instead of `enable password` (even with `service password-encryption`)?',
    options: [
      '`service password-encryption` uses weak reversible Type 7 obfuscation, whereas `enable secret` uses a strong one-way cryptographic hash (Type 5/8/9)',
      '`enable password` cannot be used over SSH',
      '`enable secret` automatically enables 802.1X on all switch ports',
      '`enable password` is deprecated and rejected by IOS'
    ],
    answer: [0],
    explanation: '`service password-encryption` applies Type 7 Vigenere obfuscation that can be reversed in milliseconds. `enable secret` (or `algorithm-type scrypt` Type 9) stores a strong one-way hash.'
  },
  {
    id: 'SF-B6',
    domain: 'security',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 49: Port Security Default Settings',
    prompt: 'When you enable `switchport port-security` on an access port without specifying any other port-security commands, what are the default maximum MAC addresses and violation mode?',
    options: [
      'Maximum 1 MAC address; Shutdown mode',
      'Maximum 1 MAC address; Restrict mode',
      'Maximum 2 MAC addresses; Protect mode',
      'Maximum 10 MAC addresses; Shutdown mode'
    ],
    answer: [0],
    explanation: 'By default, Port Security allows a maximum of 1 MAC address and uses the `shutdown` violation mode (which puts the port into `err-disabled` on violation).'
  },
  {
    id: 'SF-I5',
    domain: 'security',
    level: 'intermediate',
    type: 'single',
    source: 'Cisco Packet Tracer',
    studyRef: 'Restricting VTY SSH Access with an ACL',
    prompt: 'Which command applies Standard ACL `ADMIN_ONLY` to restrict which source IP addresses are permitted to initiate SSH connections to a router?',
    options: [
      'ip access-group ADMIN_ONLY in (under line vty 0 15)',
      'access-class ADMIN_ONLY in (under line vty 0 15)',
      'ip access-class ADMIN_ONLY out (under interface g0/0)',
      'transport access-list ADMIN_ONLY in'
    ],
    answer: [1],
    explanation: 'On router/switch interfaces you use `ip access-group`, but on `line vty 0 15` you MUST use `access-class <acl> in` to filter management logins.',
    iosCommand: 'access-class ADMIN_ONLY in'
  },
  {
    id: 'SF-I6',
    domain: 'security',
    level: 'intermediate',
    type: 'multi',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 50: DHCP Starvation vs Rogue DHCP Server',
    prompt: 'An attacker floods a VLAN with thousands of DHCP Discover frames using spoofed source MAC addresses to exhaust the DHCP server IP pool. Which two Layer 2 features help mitigate this attack? (Choose two.)',
    options: [
      'Port Security (limiting max MAC addresses per port)',
      'DHCP Snooping rate limiting (`ip dhcp snooping limit rate`)',
      'STP PortFast',
      'OSPF MD5 authentication',
      'HSRP preemption'
    ],
    answer: [0, 1],
    explanation: 'Port Security stops a single port from sourcing hundreds of spoofed Ethernet MACs, and `ip dhcp snooping limit rate <pps>` throttles DHCP packet rates on untrusted ports to defeat DHCP starvation.'
  },
  {
    id: 'SF-I7',
    domain: 'security',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 58: Enterprise Wireless Authentication (802.1X)',
    prompt: 'In a WPA2/WPA3-Enterprise Wi-Fi deployment using IEEE 802.1X, what are the three architectural roles?',
    options: [
      'Client, Switch, and DNS Server',
      'Supplicant (client device), Authenticator (AP/WLC), and Authentication Server (RADIUS/ISE)',
      'Peer, Master, and Stratum Server',
      'Root Bridge, Designated Port, and Access Port'
    ],
    answer: [1],
    explanation: 'IEEE 802.1X defines three roles: the Supplicant (endpoint), the Authenticator (AP/WLC or switch enforcing port access), and the Authentication Server (RADIUS server such as Cisco ISE).'
  },
  {
    id: 'SF-I8',
    domain: 'security',
    level: 'intermediate',
    type: 'multi',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 46: Layer 2 VLAN Hopping Mitigation',
    prompt: 'Which two switch configurations defend against Switch Spoofing and Double-Tagging VLAN hopping attacks? (Choose two.)',
    options: [
      'Hardcode access ports with `switchport mode access` and disable DTP (`switchport nonegotiate`) on trunks',
      'Move the native VLAN on trunks to an unused VLAN (not VLAN 1) and avoid assigning user ports to the native VLAN',
      'Leave all unused switch ports in VLAN 1 with `dynamic auto`',
      'Disable Spanning Tree Protocol on trunk links',
      'Enable Telnet on all SVIs'
    ],
    answer: [0, 1],
    explanation: 'Hardcoding port modes and disabling DTP prevents Switch Spoofing; moving the native VLAN to an unused VLAN (or tagging native VLAN frames with `vlan dot1q tag native`) mitigates Double-Tagging.'
  },
  {
    id: 'SF-A4',
    domain: 'security',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Named ACL Sequence Number Editing',
    cli: `R1# show access-lists CORP_IN
Extended IP access list CORP_IN
    10 deny tcp host 10.1.1.5 any eq 80
    20 permit ip any any`,
    prompt: 'You need to insert a new rule denying SSH from 10.1.1.9 BEFORE the `permit ip any any` rule without deleting the ACL. Which configuration achieves this?',
    options: [
      'Enter `ip access-list extended CORP_IN` and type `15 deny tcp host 10.1.1.9 any eq 22`',
      'Enter `ip access-list extended CORP_IN` and type `deny tcp host 10.1.1.9 any eq 22` (without a sequence number)',
      'You must delete the entire ACL with `no ip access-list extended CORP_IN` first',
      'Enter `25 deny tcp host 10.1.1.9 any eq 22`'
    ],
    answer: [0],
    explanation: 'Named ACLs (and modern numbered ACLs edited in named mode) allow inserting entries at any unused sequence number (like `15`) between `10` and `20`. Omitting a sequence number appends it at `30` (after `permit ip any any`, where it would never be matched).'
  },
  {
    id: 'SF-A5',
    domain: 'security',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Remote-Access SSL/TLS VPN vs IPsec Site-to-Site VPN',
    prompt: 'Why do organizations commonly choose a TLS/DTLS remote-access VPN (such as Cisco Secure Client / AnyConnect) for traveling employees instead of a traditional IPsec site-to-site tunnel?',
    options: [
      'TLS VPNs use TCP 443 (and DTLS UDP 443), allowing clients to traverse restrictive hotel and coffee-shop firewalls cleanly without static peer IPs',
      'IPsec cannot encrypt TCP traffic',
      'TLS VPNs require no user authentication',
      'IPsec only works on Cisco switches'
    ],
    answer: [0],
    explanation: 'Remote-access TLS/DTLS VPNs operate over port 443 (which is almost universally allowed outbound through public firewalls) and support dynamic client IPs and MFA cleanly.'
  },
  {
    id: 'SF-A6',
    domain: 'security',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'DAI with Static IP Hosts (ARP ACLs)',
    prompt: 'Dynamic ARP Inspection (DAI) is enabled on VLAN 20. A server with a statically configured IP address (not using DHCP) suddenly loses all network connectivity. How should you fix this without disabling DAI?',
    options: [
      'Configure `ip arp inspection trust` on every access port in VLAN 20',
      'Create an ARP ACL mapping the server IP to its MAC address and apply it with `ip arp inspection filter <name> vlan 20`',
      'Disable DHCP Snooping on VLAN 20',
      'Convert the server port to an 802.1Q trunk'
    ],
    answer: [1],
    explanation: 'Because static hosts never perform DHCP, they have no entry in the DHCP Snooping Binding Table and DAI drops their ARP packets. Applying an ARP ACL (`arp access-list`) with `ip arp inspection filter` authorizes static IP-to-MAC bindings while keeping DAI active.'
  },

  /* =========================================================
   * 6. AUTOMATION & PROGRAMMABILITY (+10 -> 18 total)
   * ========================================================= */
  {
    id: 'AP-B4',
    domain: 'automation',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 62: YAML vs JSON vs XML',
    prompt: 'Which data serialization format relies on **indentation (spaces)** rather than curly braces or angle brackets and is the native syntax for Ansible playbooks?',
    options: [
      'JSON',
      'XML',
      'YAML',
      'CSV'
    ],
    answer: [2],
    explanation: 'YAML (YAML Ain\'t Markup Language) uses consistent whitespace indentation and hyphens (`-`) for lists, making it highly readable for Ansible playbooks and network configuration templates.'
  },
  {
    id: 'AP-B5',
    domain: 'automation',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 61: REST API Architecture Constraints',
    prompt: 'What does the **Stateless** constraint mean in a RESTful API?',
    options: [
      'The server never stores any database records',
      'Each client HTTP request must contain all necessary authentication and context because the server does not keep session state between requests',
      'REST APIs only support HTTP GET requests',
      'REST APIs run exclusively over UDP'
    ],
    answer: [1],
    explanation: 'Statelessness means every REST request is self-contained (carrying its own token/headers/parameters), allowing API servers to scale horizontally without tracking client session memory.'
  },
  {
    id: 'AP-B6',
    domain: 'automation',
    level: 'basic',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 60: Traditional vs Controller-Based Networking',
    prompt: 'In a traditional (non-SDN) campus network, where does the Control Plane reside?',
    options: [
      'Centralized on a single cloud dashboard',
      'Distributed locally on every individual router and switch',
      'Inside the end-user PC operating system',
      'Inside the DNS server'
    ],
    answer: [1],
    explanation: 'In traditional networking, every switch and router independently runs its own Control Plane (STP, OSPF, ARP) alongside its Data Plane. SDN decouples and centralizes the Control Plane onto a controller.'
  },
  {
    id: 'AP-I4',
    domain: 'automation',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 61: REST API URI Components',
    cli: `GET https://dnac.example.com/dna/intent/api/v1/network-device?family=Switches HTTP/1.1`,
    prompt: 'In the REST API request above, what is `?family=Switches`?',
    options: [
      'The HTTP authentication header',
      'A query parameter used to filter the returned resource collection',
      'The JSON request body',
      'The protocol scheme'
    ],
    answer: [1],
    explanation: 'Everything after `?` in a URI is the query string (`key=value` pairs) used to filter, sort, or paginate results from the REST endpoint.'
  },
  {
    id: 'AP-I5',
    domain: 'automation',
    level: 'intermediate',
    type: 'single',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 62: Validating JSON Syntax',
    prompt: 'Which of the following JSON snippets is **syntactically valid**?',
    options: [
      "{ 'interface': 'Gi0/0', 'up': true }",
      '{ "interface": "Gi0/0", "up": true, }',
      '{ "interface": "Gi0/0", "up": true, "vlan": 10 }',
      '{ interface: "Gi0/0", up: True }'
    ],
    answer: [2],
    explanation: 'Strict JSON requires double quotes around all keys and strings (never single quotes), lowercase booleans (`true`/`false`), and NO trailing commas after the last property.'
  },
  {
    id: 'AP-I6',
    domain: 'automation',
    level: 'intermediate',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'NETCONF vs RESTCONF Southbound Protocols',
    prompt: 'Which transport protocol and default TCP port does **NETCONF** use when pushing YANG-modeled configurations to a Cisco IOS XE device?',
    options: [
      'HTTPS over TCP port 443',
      'SSH over TCP port 830',
      'SNMP over UDP port 161',
      'Telnet over TCP port 23'
    ],
    answer: [1],
    explanation: 'NETCONF uses XML encoding over SSH on TCP port 830 by default. RESTCONF uses JSON or XML over HTTPS (TCP 443). Both leverage YANG data models.'
  },
  {
    id: 'AP-I7',
    domain: 'automation',
    level: 'intermediate',
    type: 'multi',
    source: "Jeremy's IT Lab",
    studyRef: 'Day 60: Cisco SD-Access Underlay & Overlay',
    prompt: 'In a Cisco SD-Access (SDA) fabric managed by Catalyst Center, which two technologies build the **Overlay** network? (Choose two.)',
    options: [
      'VXLAN (Data Plane encapsulation)',
      'LISP (Control Plane endpoint-to-edge mapping)',
      'IS-IS (Underlay routing)',
      'Spanning Tree Protocol (PVST+)',
      'RIPv2'
    ],
    answer: [0, 1],
    explanation: 'Cisco SD-Access uses LISP for the Overlay Control Plane, VXLAN for the Overlay Data Plane (carrying SGTs for micro-segmentation), and Cisco TrustSec for the Policy Plane. IS-IS/OSPF builds the routed Underlay.'
  },
  {
    id: 'AP-A3',
    domain: 'automation',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'HTTP PUT vs PATCH vs POST',
    prompt: 'When updating a single interface description on a RESTCONF endpoint without resending the entire interface object, which HTTP verb is most appropriate?',
    options: [
      'GET',
      'PUT',
      'PATCH',
      'DELETE'
    ],
    answer: [2],
    explanation: '`PATCH` applies a partial modification to an existing resource. `PUT` replaces the entire resource representation (and can create it at a known URI), while `POST` creates a new resource.'
  },
  {
    id: 'AP-A4',
    domain: 'automation',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Ansible Inventory, Playbooks, and Idempotency',
    prompt: 'What does **idempotency** mean when running an Ansible playbook against 50 Cisco switches?',
    options: [
      'Running the same playbook multiple times produces the same desired state without making redundant changes if a switch already matches the playbook',
      'Ansible deletes and recreates every VLAN on every run',
      'Ansible can only configure one switch at a time',
      'Ansible requires a Python agent installed on each Catalyst switch'
    ],
    answer: [0],
    explanation: 'Idempotency guarantees that applying a playbook repeatedly yields the same end configuration — already-compliant devices report `ok` rather than `changed`, making automation safe to re-run.'
  },
  {
    id: 'AP-A5',
    domain: 'automation',
    level: 'advanced',
    type: 'single',
    source: 'Boson ExSim',
    studyRef: 'Terraform vs Ansible in Network Automation (CCNA v1.1)',
    prompt: 'In modern infrastructure automation (CCNA 200-301 v1.1), how does **Terraform** primarily differ from **Ansible**?',
    options: [
      'Terraform is a declarative Infrastructure-as-Code provisioning tool that tracks resource state files; Ansible is primarily a configuration management tool',
      'Terraform only configures Cisco Layer 2 VLANs; Ansible only provisions cloud VMs',
      'Terraform requires agents on every router; Ansible uses SNMPv1',
      'Terraform uses Ruby Cookbooks; Ansible uses XML only'
    ],
    answer: [0],
    explanation: 'CCNA 200-301 v1.1 adds Terraform alongside Ansible: Terraform excels at declarative provisioning and lifecycle tracking via state files (`.tfstate` using HCL), while Ansible excels at agentless configuration management and operational workflows.'
  }
];
