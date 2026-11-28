/* Packet Tracer-Style Interactive Lab & Cisco IOS CLI Simulation Engine (20 CCNA 200-301 Labs) */

const LAB_STORAGE_KEY = 'ccna_labs_completed_v1';

function loadCompletedLabs() {
  try {
    const raw = localStorage.getItem(LAB_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCompletedLabs(ids) {
  try {
    localStorage.setItem(LAB_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* ignore storage errors */
  }
}

/* =========================================================
 * 20 Progressive CCNA 200-301 Packet Tracer Labs
 * ========================================================= */
export const CCNA_LABS = [
  /* ---------- BASIC LABS (01 - 04) ---------- */
  {
    id: 'lab-1-ssh',
    number: '01',
    title: 'Router initial setup and SSH',
    level: 'Basic',
    domain: 'Network Fundamentals & IP Services',
    summary: 'Bring up Gi0/0 on R1, set hostname and domain name, generate RSA keys, restrict VTY to SSH, and verify reachability to PC1.',
    nodes: [
      { id: 'R1', type: 'router', label: 'R1', sub: '192.168.10.1/24', x: 165, y: 120 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'VLAN 1', x: 365, y: 120 },
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '192.168.10.10/24', x: 565, y: 120 }
    ],
    links: [
      { from: 'R1', to: 'SW1', label: 'Gi0/0 — Gi0/1', check: (d) => d.R1.interfaces['GigabitEthernet0/0']?.up },
      { from: 'SW1', to: 'PC1', label: 'Fa0/1', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('Router', {
        'GigabitEthernet0/0': { ip: '', mask: '', up: false, desc: 'LAN to SW1' }
      }),
      SW1: createSwitch('SW1', {
        'GigabitEthernet0/1': { mode: 'access', vlan: 1, up: true },
        'FastEthernet0/1': { mode: 'access', vlan: 1, up: true }
      }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1')
    }),
    objectives: [
      { id: 'host', text: 'Set R1 hostname to R1-Core', check: (d) => d.R1.hostname === 'R1-Core' },
      { id: 'ip', text: 'Configure Gi0/0 with IP 192.168.10.1 255.255.255.0 and no shutdown', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].ip === '192.168.10.1' && d.R1.interfaces['GigabitEthernet0/0'].mask === '255.255.255.0' && d.R1.interfaces['GigabitEthernet0/0'].up },
      { id: 'domain', text: 'Set ip domain-name lab.local and generate RSA keys', check: (d) => d.R1.domainName === 'lab.local' && d.R1.rsaKeys },
      { id: 'vty', text: 'Configure line vty 0 15 with transport input ssh', check: (d) => d.R1.vtyTransport === 'ssh' },
      { id: 'ping', text: 'Verify connectivity: ping 192.168.10.10 from R1', check: (d) => d.R1.pingsOk.includes('192.168.10.10') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'hostname R1-Core',
      'interface g0/0',
      ' ip address 192.168.10.1 255.255.255.0',
      ' no shutdown',
      ' exit',
      'ip domain-name lab.local',
      'crypto key generate rsa',
      'line vty 0 15',
      ' transport input ssh',
      ' end',
      'ping 192.168.10.10'
    ]
  },
  {
    id: 'lab-2-vlans',
    number: '02',
    title: 'VLANs and 802.1Q trunking',
    level: 'Basic',
    domain: 'Network Access',
    summary: 'Create VLAN 10 (Sales) and VLAN 20 (Eng) on SW1, assign access ports Fa0/1 and Fa0/2, and configure Gi0/1 as an 802.1Q trunk with Native VLAN 99.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: 'VLAN 10 (Sales)', x: 120, y: 66 },
      { id: 'PC2', type: 'pc', label: 'PC2', sub: 'VLAN 20 (Eng)', x: 120, y: 174 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Access Switch', x: 350, y: 120 },
      { id: 'SW2', type: 'switch', label: 'SW2', sub: 'Core Trunk (Native 99)', x: 575, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'SW1', label: 'Fa0/1', check: (d) => d.SW1.interfaces['FastEthernet0/1'].vlan === 10 },
      { from: 'PC2', to: 'SW1', label: 'Fa0/2', check: (d) => d.SW1.interfaces['FastEthernet0/2'].vlan === 20 },
      { from: 'SW1', to: 'SW2', label: 'Gi0/1 Trunk', check: (d) => d.SW1.interfaces['GigabitEthernet0/1'].mode === 'trunk' && d.SW1.interfaces['GigabitEthernet0/1'].nativeVlan === 99 }
    ],
    defaultDevice: 'SW1',
    createDevices: () => ({
      SW1: createSwitch('SW1', {
        'FastEthernet0/1': { mode: 'dynamic auto', vlan: 1, up: true },
        'FastEthernet0/2': { mode: 'dynamic auto', vlan: 1, up: true },
        'GigabitEthernet0/1': { mode: 'dynamic auto', vlan: 1, nativeVlan: 1, allowedVlans: '1-4094', up: true }
      }),
      SW2: createSwitch('SW2', {
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, nativeVlan: 99, allowedVlans: '10,20,99', up: true }
      }, { 10: 'Sales', 20: 'Eng', 99: 'Native' }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1'),
      PC2: createPC('PC2', '192.168.20.10', '255.255.255.0', '192.168.20.1')
    }),
    objectives: [
      { id: 'v10', text: 'Create VLAN 10 named Sales on SW1', check: (d) => Boolean(d.SW1.vlans[10]) && d.SW1.vlans[10].toLowerCase() === 'sales' },
      { id: 'v20', text: 'Create VLAN 20 named Eng on SW1', check: (d) => Boolean(d.SW1.vlans[20]) && d.SW1.vlans[20].toLowerCase() === 'eng' },
      { id: 'fa1', text: 'Set Fa0/1 as access port in VLAN 10', check: (d) => d.SW1.interfaces['FastEthernet0/1'].mode === 'access' && d.SW1.interfaces['FastEthernet0/1'].vlan === 10 },
      { id: 'fa2', text: 'Set Fa0/2 as access port in VLAN 20', check: (d) => d.SW1.interfaces['FastEthernet0/2'].mode === 'access' && d.SW1.interfaces['FastEthernet0/2'].vlan === 20 },
      { id: 'trk', text: 'Configure Gi0/1 as trunk with native VLAN 99', check: (d) => d.SW1.interfaces['GigabitEthernet0/1'].mode === 'trunk' && d.SW1.interfaces['GigabitEthernet0/1'].nativeVlan === 99 }
    ],
    solution: [
      '! On SW1:',
      'enable',
      'configure terminal',
      'vlan 10',
      ' name Sales',
      'vlan 20',
      ' name Eng',
      'interface fa0/1',
      ' switchport mode access',
      ' switchport access vlan 10',
      'interface fa0/2',
      ' switchport mode access',
      ' switchport access vlan 20',
      'interface g0/1',
      ' switchport mode trunk',
      ' switchport trunk native vlan 99',
      'end',
      'show vlan brief',
      'show interfaces trunk'
    ]
  },
  {
    id: 'lab-3-static',
    number: '03',
    title: 'Static and floating static routes',
    level: 'Basic',
    domain: 'IP Connectivity',
    summary: 'Configure a primary static route on R1 to Branch LAN 172.16.50.0/24 via Primary WAN (10.0.1.2) and a backup floating static route (AD 130) via Backup WAN (10.0.2.2).',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '192.168.1.10/24', x: 95, y: 120 },
      { id: 'R1', type: 'router', label: 'R1-HQ', sub: 'Primary + Backup WAN', x: 265, y: 120 },
      { id: 'R2', type: 'router', label: 'R2-Branch', sub: '10.0.1.2 & 10.0.2.2', x: 465, y: 120 },
      { id: 'SRV1', type: 'server', label: 'Branch-SRV', sub: '172.16.50.10/24', x: 625, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'R1', label: 'Gi0/0', check: () => true },
      { from: 'R1', to: 'R2', label: 'Primary + Floating', check: (d) => d.R1.staticRoutes.some((r) => r.dest === '172.16.50.0' && r.nextHop === '10.0.1.2') },
      { from: 'R2', to: 'SRV1', label: '172.16.50.0/24', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1-HQ', {
        'GigabitEthernet0/0': { ip: '192.168.1.1', mask: '255.255.255.0', up: true, desc: 'HQ LAN' },
        'GigabitEthernet0/1': { ip: '10.0.1.1', mask: '255.255.255.252', up: true, desc: 'Primary WAN' },
        'GigabitEthernet0/2': { ip: '10.0.2.1', mask: '255.255.255.252', up: true, desc: 'Backup WAN' }
      }),
      R2: createRouter('R2-Branch', {
        'GigabitEthernet0/0': { ip: '172.16.50.1', mask: '255.255.255.0', up: true, desc: 'Branch LAN' },
        'GigabitEthernet0/1': { ip: '10.0.1.2', mask: '255.255.255.252', up: true, desc: 'Primary WAN' }
      }),
      PC1: createPC('PC1', '192.168.1.10', '255.255.255.0', '192.168.1.1'),
      SRV1: createPC('Branch-SRV', '172.16.50.10', '255.255.255.0', '172.16.50.1')
    }),
    objectives: [
      { id: 'pri', text: 'Add primary static route: ip route 172.16.50.0 255.255.255.0 10.0.1.2', check: (d) => d.R1.staticRoutes.some((r) => r.dest === '172.16.50.0' && r.mask === '255.255.255.0' && r.nextHop === '10.0.1.2' && r.ad === 1) },
      { id: 'flt', text: 'Add floating backup static route with AD 130 via 10.0.2.2', check: (d) => d.R1.staticRoutes.some((r) => r.dest === '172.16.50.0' && r.mask === '255.255.255.0' && r.nextHop === '10.0.2.2' && r.ad === 130) },
      { id: 'def', text: 'Add default route 0.0.0.0 0.0.0.0 via 10.0.1.2', check: (d) => d.R1.staticRoutes.some((r) => r.dest === '0.0.0.0' && r.mask === '0.0.0.0' && r.nextHop === '10.0.1.2') },
      { id: 'ping', text: 'Ping Branch-SRV (172.16.50.10) from R1 or PC1', check: (d) => d.R1.pingsOk.includes('172.16.50.10') || d.PC1.pingsOk.includes('172.16.50.10') }
    ],
    solution: [
      '! On R1-HQ:',
      'enable',
      'configure terminal',
      'ip route 172.16.50.0 255.255.255.0 10.0.1.2',
      'ip route 172.16.50.0 255.255.255.0 10.0.2.2 130',
      'ip route 0.0.0.0 0.0.0.0 10.0.1.2',
      'end',
      'show ip route',
      'ping 172.16.50.10'
    ]
  },
  {
    id: 'lab-4-dhcp',
    number: '04',
    title: 'Cisco IOS DHCP server and excluded pool',
    level: 'Basic',
    domain: 'IP Services',
    summary: 'Configure R1 as the DHCPv4 server for 192.168.30.0/24, exclude .1 through .10, set default-router and DNS, then run ipconfig /renew on PC1.',
    nodes: [
      { id: 'R1', type: 'router', label: 'R1-DHCP', sub: '192.168.30.1/24', x: 165, y: 120 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Access LAN', x: 365, y: 120 },
      { id: 'PC1', type: 'pc', label: 'PC1', sub: 'DHCP Client', x: 565, y: 120 }
    ],
    links: [
      { from: 'R1', to: 'SW1', label: 'Gi0/0', check: () => true },
      { from: 'SW1', to: 'PC1', label: 'DHCP DORA', check: (d) => d.PC1.ip === '192.168.30.11' }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1-DHCP', {
        'GigabitEthernet0/0': { ip: '192.168.30.1', mask: '255.255.255.0', up: true, desc: 'LAN30' }
      }),
      SW1: createSwitch('SW1', {
        'GigabitEthernet0/1': { mode: 'access', vlan: 1, up: true },
        'FastEthernet0/1': { mode: 'access', vlan: 1, up: true }
      }),
      PC1: createPC('PC1', '169.254.12.44 (APIPA)', '255.255.0.0', '0.0.0.0')
    }),
    objectives: [
      { id: 'excl', text: 'Exclude 192.168.30.1 through 192.168.30.10 from DHCP', check: (d) => d.R1.dhcp.excluded.some((e) => e.low === '192.168.30.1' && e.high === '192.168.30.10') },
      { id: 'pool', text: 'Create DHCP pool LAN30 with network 192.168.30.0 255.255.255.0', check: (d) => d.R1.dhcp.pools['LAN30']?.network === '192.168.30.0' && d.R1.dhcp.pools['LAN30']?.mask === '255.255.255.0' },
      { id: 'gw', text: 'Set default-router 192.168.30.1 and dns-server 8.8.8.8 in pool LAN30', check: (d) => d.R1.dhcp.pools['LAN30']?.router === '192.168.30.1' && d.R1.dhcp.pools['LAN30']?.dns === '8.8.8.8' },
      { id: 'renew', text: 'Click PC1 and run ipconfig /renew to lease 192.168.30.11', check: (d) => d.PC1.ip === '192.168.30.11' }
    ],
    solution: [
      '! On R1-DHCP:',
      'enable',
      'configure terminal',
      'ip dhcp excluded-address 192.168.30.1 192.168.30.10',
      'ip dhcp pool LAN30',
      ' network 192.168.30.0 255.255.255.0',
      ' default-router 192.168.30.1',
      ' dns-server 8.8.8.8',
      ' end',
      '! Then click PC1 in the topology and run:',
      'ipconfig /renew'
    ]
  },

  /* ---------- INTERMEDIATE LABS (05 - 09) ---------- */
  {
    id: 'lab-5-roas',
    number: '05',
    title: 'Router-on-a-Stick inter-VLAN routing',
    level: 'Intermediate',
    domain: 'IP Connectivity',
    summary: 'SW1 trunk is already configured for VLANs 10 and 20. Configure R1 subinterfaces Gi0/0.10 and Gi0/0.20, then ping PC2 from PC1.',
    nodes: [
      { id: 'R1', type: 'router', label: 'R1', sub: 'ROAS Gateway', x: 350, y: 55 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Trunk Ready', x: 350, y: 170 },
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '192.168.10.10 (V10)', x: 120, y: 170 },
      { id: 'PC2', type: 'pc', label: 'PC2', sub: '192.168.20.10 (V20)', x: 580, y: 170 }
    ],
    links: [
      { from: 'R1', to: 'SW1', label: 'Gi0/0.10 & .20', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].up && d.R1.interfaces['GigabitEthernet0/0.10']?.dot1q === 10 && d.R1.interfaces['GigabitEthernet0/0.20']?.dot1q === 20 },
      { from: 'PC1', to: 'SW1', label: 'VLAN 10', check: () => true },
      { from: 'SW1', to: 'PC2', label: 'VLAN 20', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '', mask: '', up: false, desc: 'Trunk to SW1' }
      }),
      SW1: createSwitch('SW1', {
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, nativeVlan: 1, allowedVlans: '10,20', up: true },
        'FastEthernet0/1': { mode: 'access', vlan: 10, up: true },
        'FastEthernet0/2': { mode: 'access', vlan: 20, up: true }
      }, { 10: 'Sales', 20: 'Eng' }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1'),
      PC2: createPC('PC2', '192.168.20.10', '255.255.255.0', '192.168.20.1')
    }),
    objectives: [
      { id: 'up', text: 'Bring up parent interface Gi0/0 on R1 (no shutdown)', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].up },
      { id: 's10', text: 'Configure Gi0/0.10 with encapsulation dot1Q 10 and IP 192.168.10.1 255.255.255.0', check: (d) => d.R1.interfaces['GigabitEthernet0/0.10']?.dot1q === 10 && d.R1.interfaces['GigabitEthernet0/0.10']?.ip === '192.168.10.1' },
      { id: 's20', text: 'Configure Gi0/0.20 with encapsulation dot1Q 20 and IP 192.168.20.1 255.255.255.0', check: (d) => d.R1.interfaces['GigabitEthernet0/0.20']?.dot1q === 20 && d.R1.interfaces['GigabitEthernet0/0.20']?.ip === '192.168.20.1' },
      { id: 'ping', text: 'Click PC1 and ping 192.168.20.10 to confirm inter-VLAN routing', check: (d) => d.PC1.pingsOk.includes('192.168.20.10') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'interface g0/0',
      ' no shutdown',
      'interface g0/0.10',
      ' encapsulation dot1q 10',
      ' ip address 192.168.10.1 255.255.255.0',
      'interface g0/0.20',
      ' encapsulation dot1q 20',
      ' ip address 192.168.20.1 255.255.255.0',
      'end',
      '! Then click PC1 and run: ping 192.168.20.10'
    ]
  },
  {
    id: 'lab-6-lacp',
    number: '06',
    title: 'LACP EtherChannel (IEEE 802.3ad)',
    level: 'Intermediate',
    domain: 'Network Access',
    summary: 'SW2 is waiting in LACP passive mode on Gi0/1 and Gi0/2. Bundle SW1 Gi0/1 and Gi0/2 into Port-channel 1 using LACP active mode and configure Po1 as an 802.1Q trunk.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: 'VLAN 10', x: 115, y: 120 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Configure Po1 Active', x: 300, y: 120 },
      { id: 'SW2', type: 'switch', label: 'SW2', sub: 'LACP Passive Ready', x: 525, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'SW1', label: 'Fa0/1', check: () => true },
      { from: 'SW1', to: 'SW2', label: 'Po1 (Gi0/1 + Gi0/2 LACP)', check: (d) => isLacpBundled(d.SW1) && d.SW1.interfaces['Port-channel1']?.mode === 'trunk' }
    ],
    defaultDevice: 'SW1',
    createDevices: () => ({
      SW1: createSwitch('SW1', {
        'FastEthernet0/1': { mode: 'access', vlan: 10, up: true },
        'GigabitEthernet0/1': { mode: 'dynamic auto', vlan: 1, up: true, channelGroup: null, channelMode: '' },
        'GigabitEthernet0/2': { mode: 'dynamic auto', vlan: 1, up: true, channelGroup: null, channelMode: '' }
      }, { 10: 'Users' }),
      SW2: createSwitch('SW2', {
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, up: true, channelGroup: 1, channelMode: 'passive' },
        'GigabitEthernet0/2': { mode: 'trunk', vlan: 1, up: true, channelGroup: 1, channelMode: 'passive' },
        'Port-channel1': { mode: 'trunk', vlan: 1, up: true }
      }, { 10: 'Users' }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1')
    }),
    objectives: [
      { id: 'g1', text: 'Assign SW1 Gi0/1 to channel-group 1 mode active', check: (d) => d.SW1.interfaces['GigabitEthernet0/1'].channelGroup === 1 && d.SW1.interfaces['GigabitEthernet0/1'].channelMode === 'active' },
      { id: 'g2', text: 'Assign SW1 Gi0/2 to channel-group 1 mode active', check: (d) => d.SW1.interfaces['GigabitEthernet0/2'].channelGroup === 1 && d.SW1.interfaces['GigabitEthernet0/2'].channelMode === 'active' },
      { id: 'po', text: 'Configure interface Port-channel 1 with switchport mode trunk', check: (d) => d.SW1.interfaces['Port-channel1']?.mode === 'trunk' }
    ],
    solution: [
      '! On SW1:',
      'enable',
      'configure terminal',
      'interface range g0/1-2',
      ' channel-group 1 mode active',
      'interface port-channel 1',
      ' switchport mode trunk',
      'end',
      'show etherchannel summary'
    ]
  },
  {
    id: 'lab-7-stp',
    number: '07',
    title: 'Rapid-PVST+ and STP Root Bridge election',
    level: 'Intermediate',
    domain: 'Network Access',
    summary: 'Migrate SW1 to Rapid-PVST+, force SW1 to be the Root Primary for VLAN 10 and Root Secondary for VLAN 20, and verify with show spanning-tree.',
    nodes: [
      { id: 'SW1', type: 'switch', label: 'SW1-Dist1', sub: 'Target Root V10', x: 210, y: 75 },
      { id: 'SW2', type: 'switch', label: 'SW2-Dist2', sub: 'Root V20 (Pri 24576)', x: 490, y: 75 },
      { id: 'SW3', type: 'switch', label: 'SW3-Access', sub: 'Pri 32768', x: 350, y: 175 }
    ],
    links: [
      { from: 'SW1', to: 'SW2', label: 'Gi0/1 Trunk', check: (d) => d.SW1.stp.mode === 'rapid-pvst' },
      { from: 'SW1', to: 'SW3', label: 'Gi0/2 Root Path V10', check: (d) => d.SW1.stp.vlanPriority[10] === 24576 },
      { from: 'SW2', to: 'SW3', label: 'Gi0/2 Root Path V20', check: (d) => d.SW1.stp.vlanPriority[20] === 28672 }
    ],
    defaultDevice: 'SW1',
    createDevices: () => ({
      SW1: createSwitch('SW1-Dist1', {
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, up: true },
        'GigabitEthernet0/2': { mode: 'trunk', vlan: 1, up: true }
      }, { 10: 'Sales', 20: 'Eng' }),
      SW2: createSwitch('SW2-Dist2', {
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, up: true },
        'GigabitEthernet0/2': { mode: 'trunk', vlan: 1, up: true }
      }, { 10: 'Sales', 20: 'Eng' }),
      SW3: createSwitch('SW3-Access', {
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, up: true },
        'GigabitEthernet0/2': { mode: 'trunk', vlan: 1, up: true }
      }, { 10: 'Sales', 20: 'Eng' })
    }),
    objectives: [
      { id: 'mode', text: 'Enable spanning-tree mode rapid-pvst on SW1', check: (d) => d.SW1.stp.mode === 'rapid-pvst' },
      { id: 'r10', text: 'Configure SW1 as Root Primary for VLAN 10 (priority 24576)', check: (d) => d.SW1.stp.vlanPriority[10] === 24576 },
      { id: 'r20', text: 'Configure SW1 as Root Secondary for VLAN 20 (priority 28672)', check: (d) => d.SW1.stp.vlanPriority[20] === 28672 }
    ],
    solution: [
      '! On SW1-Dist1:',
      'enable',
      'configure terminal',
      'spanning-tree mode rapid-pvst',
      'spanning-tree vlan 10 root primary',
      'spanning-tree vlan 20 root secondary',
      'end',
      'show spanning-tree'
    ]
  },
  {
    id: 'lab-8-ospf',
    number: '08',
    title: 'OSPFv2 single-area adjacency and routing',
    level: 'Intermediate',
    domain: 'IP Connectivity',
    summary: 'R2 is already advertising 192.168.20.0/24 in OSPF Area 0. Configure OSPFv2 on R1 with Router ID 1.1.1.1, passive LAN interface, and verify adjacency.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '192.168.10.10/24', x: 95, y: 120 },
      { id: 'R1', type: 'router', label: 'R1', sub: '10.0.12.1/30', x: 265, y: 120 },
      { id: 'R2', type: 'router', label: 'R2', sub: '10.0.12.2/30 (Area 0)', x: 450, y: 120 },
      { id: 'PC2', type: 'pc', label: 'PC2', sub: '192.168.20.10/24', x: 615, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'R1', label: 'Gi0/0', check: () => true },
      { from: 'R1', to: 'R2', label: '10.0.12.0/30 OSPF', check: (d) => isOspfAdjacencyUp(d.R1) },
      { from: 'R2', to: 'PC2', label: 'Gi0/0', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '192.168.10.1', mask: '255.255.255.0', up: true, desc: 'LAN' },
        'GigabitEthernet0/1': { ip: '10.0.12.1', mask: '255.255.255.252', up: true, desc: 'Transit to R2' }
      }),
      R2: createRouter('R2', {
        'GigabitEthernet0/0': { ip: '192.168.20.1', mask: '255.255.255.0', up: true, desc: 'Remote LAN' },
        'GigabitEthernet0/1': { ip: '10.0.12.2', mask: '255.255.255.252', up: true, desc: 'Transit to R1' }
      }, { processId: 1, routerId: '2.2.2.2', networks: ['10.0.12.0 0.0.0.3 area 0', '192.168.20.0 0.0.0.255 area 0'], passive: ['GigabitEthernet0/0'] }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1'),
      PC2: createPC('PC2', '192.168.20.10', '255.255.255.0', '192.168.20.1')
    }),
    objectives: [
      { id: 'rid', text: 'Configure router ospf 1 with router-id 1.1.1.1 on R1', check: (d) => d.R1.ospf.processId === 1 && d.R1.ospf.routerId === '1.1.1.1' },
      { id: 'net1', text: 'Advertise transit link 10.0.12.0 0.0.0.3 area 0 to form FULL adjacency with R2', check: (d) => isOspfAdjacencyUp(d.R1) },
      { id: 'net2', text: 'Advertise LAN 192.168.10.0 0.0.0.255 area 0', check: (d) => d.R1.ospf.networks.some((n) => n.startsWith('192.168.10.0')) },
      { id: 'pass', text: 'Set passive-interface GigabitEthernet0/0 under OSPF', check: (d) => d.R1.ospf.passive.includes('GigabitEthernet0/0') },
      { id: 'ping', text: 'Ping 192.168.20.10 from R1 or PC1 to verify learned OSPF route', check: (d) => d.R1.pingsOk.includes('192.168.20.10') || d.PC1.pingsOk.includes('192.168.20.10') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'router ospf 1',
      ' router-id 1.1.1.1',
      ' network 10.0.12.0 0.0.0.3 area 0',
      ' network 192.168.10.0 0.0.0.255 area 0',
      ' passive-interface g0/0',
      ' end',
      'show ip ospf neighbor',
      'show ip route',
      'ping 192.168.20.10'
    ]
  },
  {
    id: 'lab-9-hsrp',
    number: '09',
    title: 'HSRPv2 First Hop Redundancy (FHRP)',
    level: 'Intermediate',
    domain: 'IP Connectivity',
    summary: 'R2 is running HSRPv2 Group 10 at default priority 100. Configure R1 Gi0/0 for HSRPv2 Group 10 with virtual IP 192.168.10.254, priority 110, and preemption.',
    nodes: [
      { id: 'R1', type: 'router', label: 'R1-Active', sub: '192.168.10.1 (Pri 110)', x: 210, y: 65 },
      { id: 'R2', type: 'router', label: 'R2-Standby', sub: '192.168.10.2 (Pri 100)', x: 490, y: 65 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'VIP .254', x: 350, y: 155 },
      { id: 'PC1', type: 'pc', label: 'PC1', sub: 'GW 192.168.10.254', x: 115, y: 155 }
    ],
    links: [
      { from: 'R1', to: 'SW1', label: 'HSRP Active', check: (d) => isHsrpActive(d.R1) },
      { from: 'R2', to: 'SW1', label: 'HSRP Standby', check: () => true },
      { from: 'PC1', to: 'SW1', label: 'LAN', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1-Active', {
        'GigabitEthernet0/0': { ip: '192.168.10.1', mask: '255.255.255.0', up: true, desc: 'LAN HSRP' }
      }),
      R2: createRouter('R2-Standby', {
        'GigabitEthernet0/0': { ip: '192.168.10.2', mask: '255.255.255.0', up: true, desc: 'LAN HSRP' }
      }),
      SW1: createSwitch('SW1', {
        'GigabitEthernet0/1': { mode: 'access', vlan: 1, up: true },
        'GigabitEthernet0/2': { mode: 'access', vlan: 1, up: true }
      }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.254')
    }),
    objectives: [
      { id: 'ver', text: 'Configure standby version 2 on R1 Gi0/0', check: (d) => d.R1.hsrp.version === 2 },
      { id: 'vip', text: 'Set virtual gateway IP: standby 10 ip 192.168.10.254', check: (d) => d.R1.hsrp.group === 10 && d.R1.hsrp.vip === '192.168.10.254' },
      { id: 'pri', text: 'Set standby 10 priority 110 and standby 10 preempt', check: (d) => d.R1.hsrp.priority === 110 && d.R1.hsrp.preempt },
      { id: 'ping', text: 'Click PC1 and ping the HSRP VIP 192.168.10.254', check: (d) => d.PC1.pingsOk.includes('192.168.10.254') }
    ],
    solution: [
      '! On R1-Active:',
      'enable',
      'configure terminal',
      'interface g0/0',
      ' standby version 2',
      ' standby 10 ip 192.168.10.254',
      ' standby 10 priority 110',
      ' standby 10 preempt',
      ' end',
      'show standby brief',
      '! Then click PC1 and run: ping 192.168.10.254'
    ]
  },

  /* ---------- ADVANCED LABS (10 - 12) ---------- */
  {
    id: 'lab-10-nat-acl',
    number: '10',
    title: 'PAT (NAT overload) and extended ACL',
    level: 'Advanced',
    domain: 'IP Services & Security',
    summary: 'Enable PAT overload on R1 so internal LAN 192.168.10.0/24 can reach ISP 8.8.8.8, and apply Extended ACL 101 blocking Telnet (TCP 23) inbound on Gi0/0.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '192.168.10.10 (Inside)', x: 145, y: 120 },
      { id: 'R1', type: 'router', label: 'R1-Edge', sub: 'NAT 203.0.113.2', x: 350, y: 120 },
      { id: 'ISP', type: 'cloud', label: 'ISP Cloud', sub: '8.8.8.8 (Outside)', x: 560, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'R1', label: 'Gi0/0 (Inside)', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].nat === 'inside' },
      { from: 'R1', to: 'ISP', label: 'Gi0/1 (Outside PAT)', check: (d) => d.R1.interfaces['GigabitEthernet0/1'].nat === 'outside' && d.R1.nat.overload }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1-Edge', {
        'GigabitEthernet0/0': { ip: '192.168.10.1', mask: '255.255.255.0', up: true, desc: 'LAN Inside' },
        'GigabitEthernet0/1': { ip: '203.0.113.2', mask: '255.255.255.252', up: true, desc: 'WAN Outside' }
      }),
      ISP: createRouter('ISP', {
        'GigabitEthernet0/0': { ip: '203.0.113.1', mask: '255.255.255.252', up: true, desc: 'Customer' },
        'Loopback0': { ip: '8.8.8.8', mask: '255.255.255.255', up: true, desc: 'Public DNS' }
      }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1')
    }),
    objectives: [
      { id: 'dirs', text: 'Configure ip nat inside on Gi0/0 and ip nat outside on Gi0/1', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].nat === 'inside' && d.R1.interfaces['GigabitEthernet0/1'].nat === 'outside' },
      { id: 'acl1', text: 'Create access-list 1 permit 192.168.10.0 0.0.0.255', check: (d) => d.R1.acls['1']?.some((r) => r.includes('permit') && r.includes('192.168.10.0')) },
      { id: 'pat', text: 'Enable ip nat inside source list 1 interface g0/1 overload', check: (d) => d.R1.nat.overload && d.R1.nat.acl === '1' },
      { id: 'ext', text: 'Create Extended ACL 101 denying TCP port 23 (and permitting IP any any), applied inbound on Gi0/0', check: (d) => hasTelnetDenyAcl(d.R1) },
      { id: 'ping', text: 'Click PC1 and ping 8.8.8.8 to verify PAT translation', check: (d) => d.PC1.pingsOk.includes('8.8.8.8') }
    ],
    solution: [
      '! On R1-Edge:',
      'enable',
      'configure terminal',
      'interface g0/0',
      ' ip nat inside',
      'interface g0/1',
      ' ip nat outside',
      'exit',
      'access-list 1 permit 192.168.10.0 0.0.0.255',
      'ip nat inside source list 1 interface g0/1 overload',
      'access-list 101 deny tcp any any eq 23',
      'access-list 101 permit ip any any',
      'interface g0/0',
      ' ip access-group 101 in',
      'end',
      '! Then click PC1 and run: ping 8.8.8.8'
    ]
  },
  {
    id: 'lab-11-l2sec',
    number: '11',
    title: 'Layer 2 hardening: Port Security, BPDU Guard, DHCP Snooping',
    level: 'Advanced',
    domain: 'Security Fundamentals',
    summary: 'Harden SW1 access port Fa0/1 with Port Security (max 2 sticky MACs, restrict), PortFast + BPDU Guard, and enable DHCP Snooping on VLAN 10 with Gi0/1 trusted.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: 'Access Fa0/1 (V10)', x: 145, y: 120 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Access Switch', x: 350, y: 120 },
      { id: 'SRV1', type: 'server', label: 'DHCP-SRV', sub: 'Trusted Uplink Gi0/1', x: 555, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'SW1', label: 'Fa0/1 Secured', check: (d) => d.SW1.interfaces['FastEthernet0/1'].portSec && d.SW1.interfaces['FastEthernet0/1'].bpduGuard },
      { from: 'SW1', to: 'SRV1', label: 'Gi0/1 DHCP Trust', check: (d) => d.SW1.dhcpSnooping.enabled && d.SW1.interfaces['GigabitEthernet0/1'].dhcpTrust }
    ],
    defaultDevice: 'SW1',
    createDevices: () => ({
      SW1: createSwitch('SW1', {
        'FastEthernet0/1': { mode: 'access', vlan: 10, up: true, portSec: false, maxMac: 1, sticky: false, violation: 'shutdown', portfast: false, bpduGuard: false, dhcpTrust: false },
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, nativeVlan: 1, allowedVlans: '10', up: true, dhcpTrust: false }
      }, { 10: 'Users' }),
      SRV1: createPC('DHCP-SRV', '192.168.10.5', '255.255.255.0', '192.168.10.1'),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1')
    }),
    objectives: [
      { id: 'psec', text: 'Enable Port Security on Fa0/1 (max 2, sticky MAC, violation restrict)', check: (d) => { const p = d.SW1.interfaces['FastEthernet0/1']; return p.portSec && p.maxMac === 2 && p.sticky && p.violation === 'restrict'; } },
      { id: 'bpdu', text: 'Enable spanning-tree portfast and spanning-tree bpduguard enable on Fa0/1', check: (d) => d.SW1.interfaces['FastEthernet0/1'].portfast && d.SW1.interfaces['FastEthernet0/1'].bpduGuard },
      { id: 'snoop', text: 'Enable ip dhcp snooping globally and for VLAN 10', check: (d) => d.SW1.dhcpSnooping.enabled && d.SW1.dhcpSnooping.vlans.includes(10) },
      { id: 'trust', text: 'Configure ip dhcp snooping trust on uplink Gi0/1', check: (d) => d.SW1.interfaces['GigabitEthernet0/1'].dhcpTrust }
    ],
    solution: [
      '! On SW1:',
      'enable',
      'configure terminal',
      'interface fa0/1',
      ' switchport port-security',
      ' switchport port-security maximum 2',
      ' switchport port-security mac-address sticky',
      ' switchport port-security violation restrict',
      ' spanning-tree portfast',
      ' spanning-tree bpduguard enable',
      ' exit',
      'ip dhcp snooping',
      'ip dhcp snooping vlan 10',
      'interface g0/1',
      ' ip dhcp snooping trust',
      'end',
      'show port-security interface fa0/1'
    ]
  },
  {
    id: 'lab-12-ipv6',
    number: '12',
    title: 'IPv6 unicast routing and static routes',
    level: 'Advanced',
    domain: 'IP Connectivity',
    summary: 'Enable IPv6 routing on R1, assign global unicast addresses to Gi0/0 and Gi0/1, configure an IPv6 static route to 2001:db8:20::/64 via 2001:db8:12::2, and ping Server1.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '2001:db8:10::10/64', x: 95, y: 120 },
      { id: 'R1', type: 'router', label: 'R1', sub: '2001:db8:12::1/64', x: 265, y: 120 },
      { id: 'R2', type: 'router', label: 'R2', sub: '2001:db8:12::2/64', x: 455, y: 120 },
      { id: 'SRV1', type: 'server', label: 'IPv6-SRV', sub: '2001:db8:20::10/64', x: 615, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'R1', label: 'Gi0/0', check: (d) => Boolean(d.R1.interfaces['GigabitEthernet0/0'].ipv6) },
      { from: 'R1', to: 'R2', label: 'IPv6 Transit', check: (d) => d.R1.ipv6Routing && d.R1.ipv6Routes.some((r) => r.prefix === '2001:db8:20::/64') },
      { from: 'R2', to: 'SRV1', label: '2001:db8:20::/64', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '', mask: '', ipv6: '', up: true, desc: 'IPv6 LAN' },
        'GigabitEthernet0/1': { ip: '', mask: '', ipv6: '', up: true, desc: 'IPv6 Transit' }
      }),
      R2: createRouter('R2', {
        'GigabitEthernet0/0': { ip: '', mask: '', ipv6: '2001:db8:20::1/64', up: true, desc: 'Server LAN' },
        'GigabitEthernet0/1': { ip: '', mask: '', ipv6: '2001:db8:12::2/64', up: true, desc: 'Transit' }
      }),
      PC1: createPC('PC1', '2001:db8:10::10', '/64', '2001:db8:10::1'),
      SRV1: createPC('IPv6-SRV', '2001:db8:20::10', '/64', '2001:db8:20::1')
    }),
    objectives: [
      { id: 'v6en', text: 'Enable ipv6 unicast-routing globally on R1', check: (d) => d.R1.ipv6Routing },
      { id: 'g0', text: 'Assign 2001:db8:10::1/64 to R1 Gi0/0 and 2001:db8:12::1/64 to Gi0/1', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].ipv6 === '2001:db8:10::1/64' && d.R1.interfaces['GigabitEthernet0/1'].ipv6 === '2001:db8:12::1/64' },
      { id: 'rt', text: 'Add static route: ipv6 route 2001:db8:20::/64 2001:db8:12::2', check: (d) => d.R1.ipv6Routes.some((r) => r.prefix === '2001:db8:20::/64' && r.nextHop === '2001:db8:12::2') },
      { id: 'ping', text: 'Ping 2001:db8:20::10 from R1 or PC1', check: (d) => d.R1.pingsOk.includes('2001:db8:20::10') || d.PC1.pingsOk.includes('2001:db8:20::10') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'ipv6 unicast-routing',
      'interface g0/0',
      ' ipv6 address 2001:db8:10::1/64',
      'interface g0/1',
      ' ipv6 address 2001:db8:12::1/64',
      'exit',
      'ipv6 route 2001:db8:20::/64 2001:db8:12::2',
      'end',
      'show ipv6 interface brief',
      'show ipv6 route',
      'ping 2001:db8:20::10'
    ]
  },

  /* ---------- ADDITIONAL LABS (13 - 20) ---------- */
  {
    id: 'lab-13-harden',
    number: '13',
    title: 'Switch hardening: secrets, banner and management SVI',
    level: 'Basic',
    domain: 'Security Fundamentals',
    summary: 'Secure SW1: set an enable secret, encrypt stored passwords, add a login banner, create a local admin user, protect the console line, and give the switch a management IP on VLAN 99 with a default gateway.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'Admin-PC', sub: '192.168.99.10/24', x: 110, y: 120 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Mgmt VLAN 99', x: 340, y: 120 },
      { id: 'R1', type: 'router', label: 'R1', sub: '192.168.99.1/24', x: 570, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'SW1', label: 'Fa0/1', check: () => true },
      { from: 'SW1', to: 'R1', label: 'Gi0/1 (VLAN 99)', check: (d) => Boolean(d.SW1.interfaces['Vlan99']?.up) }
    ],
    defaultDevice: 'SW1',
    createDevices: () => ({
      SW1: createSwitch('SW1', {
        'FastEthernet0/1': { mode: 'access', vlan: 99, up: true },
        'GigabitEthernet0/1': { mode: 'access', vlan: 99, up: true }
      }, { 99: 'Mgmt' }),
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '192.168.99.1', mask: '255.255.255.0', up: true, desc: 'Mgmt LAN' }
      }),
      PC1: createPC('Admin-PC', '192.168.99.10', '255.255.255.0', '192.168.99.1')
    }),
    objectives: [
      { id: 'secret', text: 'Set an enable secret of at least 8 characters (enable secret <pw>)', check: (d) => d.SW1.enableSecret.length >= 8 },
      { id: 'enc', text: 'Encrypt stored passwords with service password-encryption', check: (d) => d.SW1.pwEncryption },
      { id: 'user', text: 'Create a local user named admin with username admin secret <pw>', check: (d) => Boolean(d.SW1.users.admin) },
      { id: 'banner', text: 'Configure a login banner with banner motd #text#', check: (d) => d.SW1.banner.length > 0 },
      { id: 'lookup', text: 'Disable DNS lookups with no ip domain-lookup', check: (d) => d.SW1.domainLookup === false },
      { id: 'con', text: 'Console line: set a password, enable login, and logging synchronous', check: (d) => Boolean(d.SW1.lines.console.password) && Boolean(d.SW1.lines.console.login) && d.SW1.lines.console.loggingSync },
      { id: 'svi', text: 'Configure interface Vlan99 with 192.168.99.2 255.255.255.0 and no shutdown', check: (d) => d.SW1.interfaces['Vlan99']?.ip === '192.168.99.2' && d.SW1.interfaces['Vlan99']?.mask === '255.255.255.0' && d.SW1.interfaces['Vlan99']?.up },
      { id: 'gw', text: 'Set ip default-gateway 192.168.99.1', check: (d) => d.SW1.defaultGateway === '192.168.99.1' },
      { id: 'ping', text: 'Verify management reachability: ping 192.168.99.1 from SW1', check: (d) => d.SW1.pingsOk.includes('192.168.99.1') }
    ],
    solution: [
      '! On SW1:',
      'enable',
      'configure terminal',
      'enable secret Cisco123!',
      'service password-encryption',
      'username admin secret Adm1nPass!',
      'banner motd #Authorized access only#',
      'no ip domain-lookup',
      'line console 0',
      ' password C0nsolePw',
      ' login',
      ' logging synchronous',
      ' exit',
      'interface vlan 99',
      ' ip address 192.168.99.2 255.255.255.0',
      ' no shutdown',
      ' exit',
      'ip default-gateway 192.168.99.1',
      'end',
      'ping 192.168.99.1',
      'show running-config'
    ]
  },
  {
    id: 'lab-14-trouble-lan',
    number: '14',
    title: 'Troubleshoot a dead LAN interface',
    level: 'Basic',
    domain: 'Network Fundamentals',
    summary: 'Users on 192.168.40.0/24 cannot reach their gateway. Use show ip interface brief to find the faults on R1, fix the interface, label it, and shut down the unused port.',
    nodes: [
      { id: 'R1', type: 'router', label: 'R1', sub: 'Gi0/0 192.168.40.1', x: 165, y: 120 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'User access', x: 365, y: 120 },
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '192.168.40.10/24', x: 565, y: 120 }
    ],
    links: [
      { from: 'R1', to: 'SW1', label: 'Gi0/0', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].up && d.R1.interfaces['GigabitEthernet0/0'].mask === '255.255.255.0' },
      { from: 'SW1', to: 'PC1', label: 'Fa0/1', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '192.168.40.1', mask: '255.255.0.0', up: false, desc: '' },
        'GigabitEthernet0/1': { ip: '', mask: '', up: true, desc: '' }
      }),
      SW1: createSwitch('SW1', {
        'GigabitEthernet0/1': { mode: 'access', vlan: 1, up: true },
        'FastEthernet0/1': { mode: 'access', vlan: 1, up: true }
      }),
      PC1: createPC('PC1', '192.168.40.10', '255.255.255.0', '192.168.40.1')
    }),
    objectives: [
      { id: 'mask', text: 'Fix the Gi0/0 subnet mask to 255.255.255.0', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].ip === '192.168.40.1' && d.R1.interfaces['GigabitEthernet0/0'].mask === '255.255.255.0' },
      { id: 'up', text: 'Bring Gi0/0 up with no shutdown', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].up },
      { id: 'desc', text: 'Set the Gi0/0 description to USERS-LAN', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].desc === 'USERS-LAN' },
      { id: 'unused', text: 'Administratively shut down the unused Gi0/1 interface', check: (d) => d.R1.interfaces['GigabitEthernet0/1'].up === false },
      { id: 'ping-r1', text: 'Ping 192.168.40.10 from R1', check: (d) => d.R1.pingsOk.includes('192.168.40.10') },
      { id: 'ping-pc', text: 'Click PC1 and ping its gateway 192.168.40.1', check: (d) => d.PC1.pingsOk.includes('192.168.40.1') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'show ip interface brief',
      'configure terminal',
      'interface g0/0',
      ' ip address 192.168.40.1 255.255.255.0',
      ' description USERS-LAN',
      ' no shutdown',
      ' exit',
      'interface g0/1',
      ' shutdown',
      ' end',
      'ping 192.168.40.10',
      '! Then click PC1 and run: ping 192.168.40.1'
    ]
  },
  {
    id: 'lab-15-trunk-hardening',
    number: '15',
    title: 'Trunk hardening and unused-port lockdown',
    level: 'Intermediate',
    domain: 'Network Access',
    summary: 'On SW1, restrict the Gi0/1 trunk to VLANs 10, 20 and 99 with native VLAN 99, disable DTP, then park the unused Fa0/10 to Fa0/12 ports in a shutdown BLACKHOLE VLAN 999.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: 'VLAN 10', x: 120, y: 66 },
      { id: 'PC2', type: 'pc', label: 'PC2', sub: 'VLAN 20', x: 120, y: 174 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Harden this switch', x: 350, y: 120 },
      { id: 'SW2', type: 'switch', label: 'SW2', sub: 'Distribution', x: 575, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'SW1', label: 'Fa0/1', check: () => true },
      { from: 'PC2', to: 'SW1', label: 'Fa0/2', check: () => true },
      { from: 'SW1', to: 'SW2', label: 'Gi0/1 Trunk', check: (d) => d.SW1.interfaces['GigabitEthernet0/1'].allowedVlans === '10,20,99' && d.SW1.interfaces['GigabitEthernet0/1'].nativeVlan === 99 }
    ],
    defaultDevice: 'SW1',
    createDevices: () => ({
      SW1: createSwitch('SW1', {
        'FastEthernet0/1': { mode: 'access', vlan: 10, up: true },
        'FastEthernet0/2': { mode: 'access', vlan: 20, up: true },
        'FastEthernet0/10': { mode: 'access', vlan: 1, up: true },
        'FastEthernet0/11': { mode: 'access', vlan: 1, up: true },
        'FastEthernet0/12': { mode: 'access', vlan: 1, up: true },
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, nativeVlan: 1, allowedVlans: '1-4094', up: true }
      }, { 10: 'Sales', 20: 'Eng', 99: 'Native' }),
      SW2: createSwitch('SW2', {
        'GigabitEthernet0/1': { mode: 'trunk', vlan: 1, nativeVlan: 99, allowedVlans: '10,20,99', up: true }
      }, { 10: 'Sales', 20: 'Eng', 99: 'Native' }),
      PC1: createPC('PC1', '192.168.10.10', '255.255.255.0', '192.168.10.1'),
      PC2: createPC('PC2', '192.168.20.10', '255.255.255.0', '192.168.20.1')
    }),
    objectives: [
      { id: 'native', text: 'Set the Gi0/1 trunk native VLAN to 99', check: (d) => d.SW1.interfaces['GigabitEthernet0/1'].nativeVlan === 99 },
      { id: 'allowed', text: 'Allow only VLANs 10,20,99 on the Gi0/1 trunk', check: (d) => d.SW1.interfaces['GigabitEthernet0/1'].allowedVlans === '10,20,99' },
      { id: 'dtp', text: 'Disable DTP on Gi0/1 with switchport nonegotiate', check: (d) => Boolean(d.SW1.interfaces['GigabitEthernet0/1'].nonegotiate) },
      { id: 'vlan999', text: 'Create VLAN 999 named BLACKHOLE', check: (d) => (d.SW1.vlans[999] || '').toLowerCase() === 'blackhole' },
      { id: 'park', text: 'Place Fa0/10, Fa0/11 and Fa0/12 in access VLAN 999', check: (d) => ['10', '11', '12'].every((n) => d.SW1.interfaces[`FastEthernet0/${n}`].mode === 'access' && d.SW1.interfaces[`FastEthernet0/${n}`].vlan === 999) },
      { id: 'shut', text: 'Shut down Fa0/10, Fa0/11 and Fa0/12', check: (d) => ['10', '11', '12'].every((n) => d.SW1.interfaces[`FastEthernet0/${n}`].up === false) }
    ],
    solution: [
      '! On SW1:',
      'enable',
      'configure terminal',
      'vlan 999',
      ' name BLACKHOLE',
      ' exit',
      'interface g0/1',
      ' switchport trunk native vlan 99',
      ' switchport trunk allowed vlan 10,20,99',
      ' switchport nonegotiate',
      ' exit',
      'interface range f0/10-12',
      ' switchport mode access',
      ' switchport access vlan 999',
      ' shutdown',
      ' end',
      'show interfaces trunk',
      'show vlan brief'
    ]
  },
  {
    id: 'lab-16-ospf-default',
    number: '16',
    title: 'OSPF default route injection and passive interface',
    level: 'Intermediate',
    domain: 'IP Connectivity',
    summary: 'R1 is the internet edge. Add a static default route to the ISP, form OSPF Area 0 with R2, keep Gi0/0 passive, and advertise the default route with default-information originate so R2 can reach 8.8.8.8.',
    nodes: [
      { id: 'ISP', type: 'cloud', label: 'ISP', sub: '203.0.113.1/30', x: 90, y: 120 },
      { id: 'R1', type: 'router', label: 'R1', sub: 'Edge Router', x: 265, y: 120 },
      { id: 'R2', type: 'router', label: 'R2', sub: '10.0.12.2/30 (Area 0)', x: 455, y: 120 },
      { id: 'PC2', type: 'pc', label: 'PC2', sub: '192.168.20.10/24', x: 615, y: 120 }
    ],
    links: [
      { from: 'ISP', to: 'R1', label: 'Gi0/0', check: (d) => d.R1.staticRoutes.some((r) => r.dest === '0.0.0.0' && r.nextHop === '203.0.113.1') },
      { from: 'R1', to: 'R2', label: '10.0.12.0/30 OSPF', check: (d) => isOspfAdjacencyUp(d.R1) },
      { from: 'R2', to: 'PC2', label: 'Gi0/0', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      ISP: createPC('ISP', '203.0.113.1', '255.255.255.252', '0.0.0.0'),
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '203.0.113.2', mask: '255.255.255.252', up: true, desc: 'ISP uplink' },
        'GigabitEthernet0/1': { ip: '10.0.12.1', mask: '255.255.255.252', up: true, desc: 'Transit to R2' }
      }),
      R2: createRouter('R2', {
        'GigabitEthernet0/0': { ip: '192.168.20.1', mask: '255.255.255.0', up: true, desc: 'LAN20' },
        'GigabitEthernet0/1': { ip: '10.0.12.2', mask: '255.255.255.252', up: true, desc: 'Transit to R1' }
      }, { processId: 1, routerId: '2.2.2.2', networks: ['10.0.12.0 0.0.0.3 area 0', '192.168.20.0 0.0.0.255 area 0'], passive: ['GigabitEthernet0/0'] }),
      PC2: createPC('PC2', '192.168.20.10', '255.255.255.0', '192.168.20.1')
    }),
    objectives: [
      { id: 'static', text: 'Add default route: ip route 0.0.0.0 0.0.0.0 203.0.113.1', check: (d) => d.R1.staticRoutes.some((r) => r.dest === '0.0.0.0' && r.mask === '0.0.0.0' && r.nextHop === '203.0.113.1') },
      { id: 'rid', text: 'Start router ospf 1 and set router-id 1.1.1.1', check: (d) => d.R1.ospf.processId === 1 && d.R1.ospf.routerId === '1.1.1.1' },
      { id: 'net', text: 'Advertise 10.0.12.0 0.0.0.3 in area 0 to form FULL adjacency with R2', check: (d) => isOspfAdjacencyUp(d.R1) },
      { id: 'passive', text: 'Make Gi0/0 (ISP link) a passive interface in OSPF', check: (d) => d.R1.ospf.passive.includes('GigabitEthernet0/0') },
      { id: 'orig', text: 'Advertise the default route with default-information originate', check: (d) => Boolean(d.R1.ospf.defaultOriginate) },
      { id: 'ping-r1', text: 'Ping 8.8.8.8 from R1', check: (d) => d.R1.pingsOk.includes('8.8.8.8') },
      { id: 'ping-r2', text: 'Click R2 and ping 8.8.8.8 (R2 learns the default via OSPF)', check: (d) => d.R2.pingsOk.includes('8.8.8.8') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'ip route 0.0.0.0 0.0.0.0 203.0.113.1',
      'router ospf 1',
      ' router-id 1.1.1.1',
      ' network 10.0.12.0 0.0.0.3 area 0',
      ' passive-interface g0/0',
      ' default-information originate',
      ' end',
      'ping 8.8.8.8',
      '! Then click R2 and run:',
      'show ip route',
      'ping 8.8.8.8'
    ]
  },
  {
    id: 'lab-17-ntp-syslog',
    number: '17',
    title: 'NTP, syslog and SNMP monitoring',
    level: 'Intermediate',
    domain: 'IP Services',
    summary: 'Point R1 at the NTP and syslog server 10.0.0.100, stamp log messages with date and time, limit the log level to informational, and add a read-only SNMP community.',
    nodes: [
      { id: 'R1', type: 'router', label: 'R1', sub: '10.0.0.1/24', x: 165, y: 120 },
      { id: 'SW1', type: 'switch', label: 'SW1', sub: 'Server LAN', x: 365, y: 120 },
      { id: 'SRV1', type: 'server', label: 'NMS-SRV', sub: '10.0.0.100 NTP/Syslog', x: 565, y: 120 }
    ],
    links: [
      { from: 'R1', to: 'SW1', label: 'Gi0/0', check: () => true },
      { from: 'SW1', to: 'SRV1', label: 'Fa0/1', check: (d) => d.R1.ntpServers.includes('10.0.0.100') && d.R1.logHosts.includes('10.0.0.100') }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '10.0.0.1', mask: '255.255.255.0', up: true, desc: 'Server LAN' }
      }),
      SW1: createSwitch('SW1', {
        'GigabitEthernet0/1': { mode: 'access', vlan: 1, up: true },
        'FastEthernet0/1': { mode: 'access', vlan: 1, up: true }
      }),
      SRV1: createPC('NMS-SRV', '10.0.0.100', '255.255.255.0', '10.0.0.1')
    }),
    objectives: [
      { id: 'ntp', text: 'Synchronize time with ntp server 10.0.0.100', check: (d) => d.R1.ntpServers.includes('10.0.0.100') },
      { id: 'host', text: 'Send logs to the syslog server with logging host 10.0.0.100', check: (d) => d.R1.logHosts.includes('10.0.0.100') },
      { id: 'trap', text: 'Limit the log level with logging trap informational', check: (d) => ['informational', '6'].includes(d.R1.logTrap) },
      { id: 'ts', text: 'Add timestamps: service timestamps log datetime msec', check: (d) => d.R1.timestamps },
      { id: 'snmp', text: 'Configure SNMP community CCNA-RO as read-only (no read-write communities)', check: (d) => d.R1.snmp.some((c) => c.name === 'CCNA-RO' && c.mode === 'ro') && !d.R1.snmp.some((c) => c.mode === 'rw') },
      { id: 'ping', text: 'Verify reachability: ping 10.0.0.100 from R1', check: (d) => d.R1.pingsOk.includes('10.0.0.100') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'ntp server 10.0.0.100',
      'service timestamps log datetime msec',
      'logging host 10.0.0.100',
      'logging trap informational',
      'snmp-server community CCNA-RO ro',
      'end',
      'ping 10.0.0.100',
      'show ntp status',
      'show logging',
      'show snmp'
    ]
  },
  {
    id: 'lab-18-named-acl',
    number: '18',
    title: 'Named ACLs: protect VTY and isolate guests',
    level: 'Intermediate',
    domain: 'Security Fundamentals',
    summary: 'Create a named standard ACL MGMT-ONLY and apply it to the VTY lines, then build a named extended ACL GUEST-IN that blocks the guest LAN from the admin LAN while permitting everything else.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'Admin-PC', sub: '192.168.10.10/24', x: 110, y: 120 },
      { id: 'R1', type: 'router', label: 'R1', sub: 'Gi0/0 admin, Gi0/2 guest', x: 350, y: 120 },
      { id: 'PC2', type: 'pc', label: 'Guest-PC', sub: '192.168.50.10/24', x: 580, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'R1', label: 'Gi0/0', check: (d) => d.R1.lines.vty.accessClass === 'MGMT-ONLY' },
      { from: 'R1', to: 'PC2', label: 'Gi0/2', check: (d) => d.R1.interfaces['GigabitEthernet0/2'].aclIn === 'GUEST-IN' }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '192.168.10.1', mask: '255.255.255.0', up: true, desc: 'Admin LAN' },
        'GigabitEthernet0/2': { ip: '192.168.50.1', mask: '255.255.255.0', up: true, desc: 'Guest LAN' }
      }),
      PC1: createPC('Admin-PC', '192.168.10.10', '255.255.255.0', '192.168.10.1'),
      PC2: createPC('Guest-PC', '192.168.50.10', '255.255.255.0', '192.168.50.1')
    }),
    objectives: [
      { id: 'std', text: 'Create standard ACL MGMT-ONLY that permits 192.168.10.0 0.0.0.255', check: (d) => (d.R1.acls['MGMT-ONLY'] || []).some((r) => r.startsWith('permit') && r.includes('192.168.10.0 0.0.0.255')) },
      { id: 'vty', text: 'Apply it to line vty 0 4 with access-class MGMT-ONLY in', check: (d) => d.R1.lines.vty.accessClass === 'MGMT-ONLY' },
      { id: 'deny', text: 'Create extended ACL GUEST-IN denying ip 192.168.50.0 0.0.0.255 to 192.168.10.0 0.0.0.255', check: (d) => (d.R1.acls['GUEST-IN'] || []).some((r) => r.startsWith('deny') && r.includes('192.168.50.0 0.0.0.255') && r.includes('192.168.10.0 0.0.0.255')) },
      { id: 'permit', text: 'End GUEST-IN with permit ip any any', check: (d) => (d.R1.acls['GUEST-IN'] || []).some((r) => /^permit ip any any/.test(r)) },
      { id: 'apply', text: 'Apply GUEST-IN inbound on Gi0/2 with ip access-group GUEST-IN in', check: (d) => d.R1.interfaces['GigabitEthernet0/2'].aclIn === 'GUEST-IN' }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'ip access-list standard MGMT-ONLY',
      ' permit 192.168.10.0 0.0.0.255',
      ' exit',
      'line vty 0 4',
      ' access-class MGMT-ONLY in',
      ' exit',
      'ip access-list extended GUEST-IN',
      ' deny ip 192.168.50.0 0.0.0.255 192.168.10.0 0.0.0.255',
      ' permit ip any any',
      ' exit',
      'interface g0/2',
      ' ip access-group GUEST-IN in',
      ' end',
      'show ip access-lists'
    ]
  },
  {
    id: 'lab-19-multifault',
    number: '19',
    title: 'Troubleshooting: three hidden faults to the branch server',
    level: 'Advanced',
    domain: 'IP Connectivity',
    summary: 'PC1 cannot ping Branch-SRV (172.16.50.10). R1 has three independent faults. Use show ip interface brief, show ip route and show access-lists, fix each one, and prove it with a ping from PC1.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '192.168.1.10/24', x: 95, y: 120 },
      { id: 'R1', type: 'router', label: 'R1-HQ', sub: 'Three faults here', x: 265, y: 120 },
      { id: 'R2', type: 'router', label: 'R2-Branch', sub: '10.0.1.2/30', x: 465, y: 120 },
      { id: 'SRV1', type: 'server', label: 'Branch-SRV', sub: '172.16.50.10/24', x: 625, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'R1', label: 'Gi0/0', check: (d) => !d.R1.interfaces['GigabitEthernet0/0'].aclIn || !(d.R1.acls[d.R1.interfaces['GigabitEthernet0/0'].aclIn] || []).some((r) => r.includes('deny')) },
      { from: 'R1', to: 'R2', label: 'Gi0/1 WAN', check: (d) => d.R1.interfaces['GigabitEthernet0/1'].up && d.R1.staticRoutes.some((r) => r.dest === '172.16.50.0' && r.nextHop === '10.0.1.2') },
      { from: 'R2', to: 'SRV1', label: '172.16.50.0/24', check: () => true }
    ],
    defaultDevice: 'R1',
    createDevices: () => {
      const r1 = createRouter('R1-HQ', {
        'GigabitEthernet0/0': { ip: '192.168.1.1', mask: '255.255.255.0', up: true, desc: 'HQ LAN', aclIn: '101' },
        'GigabitEthernet0/1': { ip: '10.0.1.1', mask: '255.255.255.252', up: false, desc: 'Primary WAN' }
      });
      r1.acls['101'] = ['deny icmp 192.168.1.0 0.0.0.255 any', 'permit ip any any'];
      r1.staticRoutes.push({ dest: '172.16.50.0', mask: '255.255.255.0', nextHop: '10.0.9.2', ad: 1 });
      return {
        PC1: createPC('PC1', '192.168.1.10', '255.255.255.0', '192.168.1.1'),
        R1: r1,
        R2: createRouter('R2-Branch', {
          'GigabitEthernet0/0': { ip: '172.16.50.1', mask: '255.255.255.0', up: true, desc: 'Branch LAN' },
          'GigabitEthernet0/1': { ip: '10.0.1.2', mask: '255.255.255.252', up: true, desc: 'Primary WAN' }
        }),
        SRV1: createPC('Branch-SRV', '172.16.50.10', '255.255.255.0', '172.16.50.1')
      };
    },
    objectives: [
      { id: 'wan', text: 'Fault 1: bring up the R1 Gi0/1 WAN interface', check: (d) => d.R1.interfaces['GigabitEthernet0/1'].up },
      { id: 'badroute', text: 'Fault 2a: remove the wrong static route via 10.0.9.2', check: (d) => !d.R1.staticRoutes.some((r) => r.nextHop === '10.0.9.2') },
      { id: 'goodroute', text: 'Fault 2b: add ip route 172.16.50.0 255.255.255.0 10.0.1.2', check: (d) => d.R1.staticRoutes.some((r) => r.dest === '172.16.50.0' && r.mask === '255.255.255.0' && r.nextHop === '10.0.1.2') },
      { id: 'acl', text: 'Fault 3: stop ACL 101 from denying ICMP on Gi0/0 (remove it from the interface or delete the ACL)', check: (d) => { const n = d.R1.interfaces['GigabitEthernet0/0'].aclIn; return !n || !(d.R1.acls[n] || []).some((r) => r.includes('deny')); } },
      { id: 'ping', text: 'Click PC1 and ping 172.16.50.10 successfully', check: (d) => d.PC1.pingsOk.includes('172.16.50.10') }
    ],
    solution: [
      '! On R1-HQ:',
      'enable',
      'show ip interface brief',
      'show ip route',
      'show access-lists',
      'configure terminal',
      'interface g0/1',
      ' no shutdown',
      ' exit',
      'no ip route 172.16.50.0 255.255.255.0 10.0.9.2',
      'ip route 172.16.50.0 255.255.255.0 10.0.1.2',
      'interface g0/0',
      ' no ip access-group 101 in',
      ' end',
      '! Then click PC1 and run: ping 172.16.50.10'
    ]
  },
  {
    id: 'lab-20-ipv6-eui64',
    number: '20',
    title: 'IPv6 EUI-64 and link-local addressing',
    level: 'Advanced',
    domain: 'IP Connectivity',
    summary: 'Enable IPv6 routing on R1, let Gi0/0 (MAC 0001.4321.0A01) build its address with EUI-64 from 2001:db8:1:1::/64, give Gi0/1 the static address 2001:db8:1:12::1/64, set link-local fe80::1 on both, and ping R2.',
    nodes: [
      { id: 'PC1', type: 'pc', label: 'PC1', sub: '2001:db8:1:1::10/64', x: 130, y: 120 },
      { id: 'R1', type: 'router', label: 'R1', sub: 'EUI-64 on Gi0/0', x: 345, y: 120 },
      { id: 'R2', type: 'router', label: 'R2', sub: '2001:db8:1:12::2/64', x: 560, y: 120 }
    ],
    links: [
      { from: 'PC1', to: 'R1', label: 'Gi0/0 EUI-64', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].ipv6 === '2001:db8:1:1:201:43ff:fe21:a01/64' },
      { from: 'R1', to: 'R2', label: 'Gi0/1 2001:db8:1:12::/64', check: (d) => d.R1.interfaces['GigabitEthernet0/1'].ipv6 === '2001:db8:1:12::1/64' }
    ],
    defaultDevice: 'R1',
    createDevices: () => ({
      PC1: createPC('PC1', '2001:db8:1:1::10', '/64', 'fe80::1'),
      R1: createRouter('R1', {
        'GigabitEthernet0/0': { ip: '', mask: '', ipv6: '', up: true, desc: 'LAN', mac: '0001.4321.0A01' },
        'GigabitEthernet0/1': { ip: '', mask: '', ipv6: '', up: true, desc: 'Transit', mac: '0001.4321.0A02' }
      }),
      R2: createRouter('R2', {
        'GigabitEthernet0/1': { ip: '', mask: '', ipv6: '2001:db8:1:12::2/64', linkLocal: 'fe80::2', up: true, desc: 'Transit', mac: '0001.4321.0B01' }
      })
    }),
    objectives: [
      { id: 'en', text: 'Enable ipv6 unicast-routing on R1', check: (d) => d.R1.ipv6Routing },
      { id: 'eui', text: 'Gi0/0: ipv6 address 2001:db8:1:1::/64 eui-64', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].ipv6 === '2001:db8:1:1:201:43ff:fe21:a01/64' },
      { id: 'static', text: 'Gi0/1: ipv6 address 2001:db8:1:12::1/64', check: (d) => d.R1.interfaces['GigabitEthernet0/1'].ipv6 === '2001:db8:1:12::1/64' },
      { id: 'll', text: 'Set the link-local address fe80::1 on both Gi0/0 and Gi0/1', check: (d) => d.R1.interfaces['GigabitEthernet0/0'].linkLocal === 'fe80::1' && d.R1.interfaces['GigabitEthernet0/1'].linkLocal === 'fe80::1' },
      { id: 'ping', text: 'Ping R2 at 2001:db8:1:12::2 from R1', check: (d) => d.R1.pingsOk.includes('2001:db8:1:12::2') }
    ],
    solution: [
      '! On R1:',
      'enable',
      'configure terminal',
      'ipv6 unicast-routing',
      'interface g0/0',
      ' ipv6 address 2001:db8:1:1::/64 eui-64',
      ' ipv6 address fe80::1 link-local',
      'interface g0/1',
      ' ipv6 address 2001:db8:1:12::1/64',
      ' ipv6 address fe80::1 link-local',
      ' end',
      'show ipv6 interface brief',
      'ping 2001:db8:1:12::2'
    ]
  }
];

/* Labs in study order (Basic, Intermediate, Advanced; then by lab number). */
const LEVEL_RANK = { Basic: 0, Intermediate: 1, Advanced: 2 };
const LABS_BY_LEVEL = [...CCNA_LABS].sort(
  (a, b) => LEVEL_RANK[a.level] - LEVEL_RANK[b.level] || Number(a.number) - Number(b.number)
);

/* =========================================================
 * Device Factory Helpers
 * ========================================================= */
/* Device-wide settings shared by routers and switches (hardening, services, lines). */
function commonDeviceState() {
  return {
    enableSecret: '',
    pwEncryption: false,
    banner: '',
    domainLookup: true,
    users: {},
    lines: {
      console: { password: '', login: false, loggingSync: false },
      vty: { password: '', login: false, accessClass: '' }
    },
    currentLine: 'vty',
    currentAcl: null,
    aclType: 'standard',
    defaultGateway: '',
    ntpServers: [],
    logHosts: [],
    logTrap: '',
    timestamps: false,
    snmp: []
  };
}

/* EUI-64 interface identifier derived from a Cisco dotted MAC (e.g. 0001.4321.0A01). */
function euiFromMac(mac) {
  const h = mac.replace(/\./g, '').toLowerCase();
  const b0 = (parseInt(h.slice(0, 2), 16) ^ 2).toString(16).padStart(2, '0');
  const groups = [b0 + h.slice(2, 4), `${h.slice(4, 6)}ff`, `fe${h.slice(6, 8)}`, h.slice(8, 12)];
  return groups.map((g) => g.replace(/^0+(?=.)/, '')).join(':');
}

function createRouter(hostname, interfaces, ospfPreset = null) {
  return {
    ...commonDeviceState(),
    kind: 'router',
    hostname,
    mode: 'user',
    currentIf: null,
    currentIfRange: null,
    currentDhcpPool: null,
    domainName: '',
    rsaKeys: false,
    vtyTransport: 'telnet',
    ipv6Routing: false,
    ipv6Routes: [],
    staticRoutes: [],
    dhcp: { excluded: [], pools: {} },
    hsrp: { version: 1, group: null, vip: '', priority: 100, preempt: false },
    interfaces,
    ospf: ospfPreset || { processId: null, routerId: '', networks: [], passive: [] },
    nat: { overload: false, acl: '', outIf: '' },
    acls: {},
    pingsOk: [],
    history: [],
    output: [
      `${hostname} Cisco IOS Software (Simulated CCNA 200-301 Lab)`,
      'Type "enable" or "?" for context help.'
    ]
  };
}

function createSwitch(hostname, interfaces, extraVlans = {}) {
  return {
    ...commonDeviceState(),
    kind: 'switch',
    hostname,
    mode: 'user',
    currentIf: null,
    currentIfRange: null,
    currentVlan: null,
    vlans: { 1: 'default', ...extraVlans },
    stp: { mode: 'pvst', vlanPriority: { 1: 32768, 10: 32768, 20: 32768 } },
    interfaces,
    dhcpSnooping: { enabled: false, vlans: [] },
    pingsOk: [],
    history: [],
    output: [
      `${hostname} Catalyst 2960 IOS (Simulated CCNA 200-301 Lab)`,
      'Type "enable" or "?" for context help.'
    ]
  };
}

function createPC(hostname, ip, mask, gateway) {
  return {
    kind: 'pc',
    hostname,
    ip,
    mask,
    gateway,
    pingsOk: [],
    history: [],
    output: [
      `${hostname} Command Prompt`,
      `Address: ${ip}  Mask: ${mask}  Gateway: ${gateway}`,
      'Available commands: ipconfig, ipconfig /renew, ping <ip>, clear'
    ]
  };
}

/* =========================================================
 * Lab Validation Helpers
 * ========================================================= */
function isOspfAdjacencyUp(r1) {
  return r1.ospf.processId === 1 && r1.ospf.networks.some((n) => n.startsWith('10.0.12.0') && n.includes('area 0'));
}

function isLacpBundled(sw1) {
  const g1 = sw1.interfaces['GigabitEthernet0/1'];
  const g2 = sw1.interfaces['GigabitEthernet0/2'];
  return g1?.channelGroup === 1 && g1?.channelMode === 'active' && g2?.channelGroup === 1 && g2?.channelMode === 'active';
}

function isHsrpActive(r1) {
  return r1.hsrp.version === 2 && r1.hsrp.group === 10 && r1.hsrp.vip === '192.168.10.254' && r1.hsrp.priority > 100 && r1.hsrp.preempt;
}

function hasTelnetDenyAcl(r1) {
  const aclName = r1.interfaces['GigabitEthernet0/0']?.aclIn;
  if (!aclName || !r1.acls[aclName]) return false;
  const rules = r1.acls[aclName];
  const hasDeny23 = rules.some((r) => r.includes('deny') && r.includes('tcp') && (r.includes('eq 23') || r.includes('eq telnet')));
  const hasPermit = rules.some((r) => r.includes('permit') && r.includes('any'));
  return hasDeny23 && hasPermit;
}

function normalizeInterfaceName(raw) {
  const s = raw.trim().toLowerCase();
  const subMatch = s.match(/^(g|gi|gig|gigabitethernet)\s*(\d+\/\d+(?:\.\d+)?)$/);
  if (subMatch) return `GigabitEthernet${subMatch[2]}`;
  const faMatch = s.match(/^(f|fa|fast|fastethernet)\s*(\d+\/\d+)$/);
  if (faMatch) return `FastEthernet${faMatch[2]}`;
  const poMatch = s.match(/^(po|port-channel)\s*(\d+)$/);
  if (poMatch) return `Port-channel${poMatch[2]}`;
  const loMatch = s.match(/^(lo|loopback)\s*(\d+)$/);
  if (loMatch) return `Loopback${loMatch[2]}`;
  const vlanMatch = s.match(/^vlan\s*(\d+)$/);
  if (vlanMatch) return `Vlan${vlanMatch[1]}`;
  return null;
}

function getPrompt(dev) {
  if (dev.kind === 'pc') return `${dev.hostname}> `;
  const h = dev.hostname;
  if (dev.mode === 'user') return `${h}>`;
  if (dev.mode === 'priv') return `${h}#`;
  if (dev.mode === 'config') return `${h}(config)#`;
  if (dev.mode === 'if') {
    if (dev.currentIfRange) return `${h}(config-if-range)#`;
    return dev.currentIf?.includes('.') ? `${h}(config-subif)#` : `${h}(config-if)#`;
  }
  if (dev.mode === 'dhcp') return `${h}(dhcp-config)#`;
  if (dev.mode === 'router') return `${h}(config-router)#`;
  if (dev.mode === 'vlan') return `${h}(config-vlan)#`;
  if (dev.mode === 'line') return `${h}(config-line)#`;
  if (dev.mode === 'acl') return `${h}(config-${dev.aclType === 'extended' ? 'ext' : 'std'}-nacl)#`;
  return `${h}#`;
}

/* =========================================================
 * Simulated Ping Engine (Real Topology Awareness)
 * ========================================================= */
function runSimulatedPing(lab, devices, sourceId, targetIp) {
  const lines = ['Type escape sequence to abort.', `Sending 5, 100-byte ICMP Echos to ${targetIp}, timeout is 2 seconds:`];
  let success = false;
  let reason = 'Request timed out.';

  if (lab.id === 'lab-1-ssh') {
    const g0 = devices.R1.interfaces['GigabitEthernet0/0'];
    if ((sourceId === 'R1' && targetIp === '192.168.10.10') || (sourceId === 'PC1' && targetIp === '192.168.10.1')) {
      if (g0.up && g0.ip === '192.168.10.1' && g0.mask === '255.255.255.0') success = true;
      else reason = 'R1 Gi0/0 is down or missing 192.168.10.1/24.';
    }
  } else if (lab.id === 'lab-3-static') {
    if (targetIp === '172.16.50.10' || targetIp === '172.16.50.1') {
      if (devices.R1.staticRoutes.some((r) => (r.dest === '172.16.50.0' || r.dest === '0.0.0.0') && r.nextHop === '10.0.1.2')) {
        success = true;
      } else {
        reason = 'No static route to 172.16.50.0/24 via 10.0.1.2 on R1-HQ.';
      }
    }
  } else if (lab.id === 'lab-5-roas') {
    const g0 = devices.R1.interfaces['GigabitEthernet0/0'];
    const s10 = devices.R1.interfaces['GigabitEthernet0/0.10'];
    const s20 = devices.R1.interfaces['GigabitEthernet0/0.20'];
    const roasOk = g0.up && s10?.dot1q === 10 && s10?.ip === '192.168.10.1' && s20?.dot1q === 20 && s20?.ip === '192.168.20.1';
    if (['192.168.20.10', '192.168.10.10', '192.168.10.1', '192.168.20.1'].includes(targetIp)) {
      if (roasOk) success = true;
      else reason = 'Router-on-a-Stick subinterfaces (.10 / .20) or parent Gi0/0 not ready.';
    }
  } else if (lab.id === 'lab-8-ospf') {
    if (targetIp === '10.0.12.2' || targetIp === '10.0.12.1') {
      success = true;
    } else if (targetIp === '192.168.20.10' || targetIp === '192.168.20.1') {
      if (isOspfAdjacencyUp(devices.R1)) success = true;
      else reason = 'No route to 192.168.20.0/24 — OSPF adjacency with R2 is not FULL.';
    }
  } else if (lab.id === 'lab-9-hsrp') {
    if (targetIp === '192.168.10.254') {
      if (isHsrpActive(devices.R1)) success = true;
      else reason = 'HSRPv2 Group 10 VIP 192.168.10.254 is not active on R1 yet.';
    }
  } else if (lab.id === 'lab-10-nat-acl') {
    const r1 = devices.R1;
    const natReady =
      r1.interfaces['GigabitEthernet0/0'].nat === 'inside' &&
      r1.interfaces['GigabitEthernet0/1'].nat === 'outside' &&
      r1.nat.overload &&
      r1.acls[r1.nat.acl]?.some((r) => r.includes('permit') && r.includes('192.168.10.0'));
    if (targetIp === '8.8.8.8') {
      if (sourceId === 'R1') success = true;
      else if (sourceId === 'PC1') {
        if (natReady) success = true;
        else reason = 'ISP dropped private source IP 192.168.10.10 — PAT (NAT overload) is not configured.';
      }
    }
  } else if (lab.id === 'lab-12-ipv6') {
    if (targetIp.toLowerCase() === '2001:db8:20::10') {
      const r1 = devices.R1;
      const ok =
        r1.ipv6Routing &&
        r1.interfaces['GigabitEthernet0/0'].ipv6 === '2001:db8:10::1/64' &&
        r1.interfaces['GigabitEthernet0/1'].ipv6 === '2001:db8:12::1/64' &&
        r1.ipv6Routes.some((r) => r.prefix === '2001:db8:20::/64' && r.nextHop === '2001:db8:12::2');
      if (ok) success = true;
      else reason = 'Ensure ipv6 unicast-routing, Gi0/0 & Gi0/1 IPv6 addresses, and ipv6 route are configured on R1.';
    }
  } else if (lab.id === 'lab-13-harden') {
    const svi = devices.SW1.interfaces['Vlan99'];
    if (sourceId === 'SW1' && targetIp === '192.168.99.1') {
      if (svi?.up && svi.ip?.startsWith('192.168.99.')) success = true;
      else reason = 'SW1 has no working management SVI: configure and enable interface Vlan99 in 192.168.99.0/24.';
    }
  } else if (lab.id === 'lab-14-trouble-lan') {
    const g0 = devices.R1.interfaces['GigabitEthernet0/0'];
    const lanOk = g0.up && g0.ip === '192.168.40.1' && g0.mask === '255.255.255.0';
    if ((sourceId === 'R1' && targetIp === '192.168.40.10') || (sourceId === 'PC1' && targetIp === '192.168.40.1')) {
      if (lanOk) success = true;
      else if (!g0.up) reason = 'R1 Gi0/0 is administratively down.';
      else reason = 'R1 Gi0/0 mask does not match the 192.168.40.0/24 LAN.';
    }
  } else if (lab.id === 'lab-16-ospf-default') {
    const r1 = devices.R1;
    const g0 = r1.interfaces['GigabitEthernet0/0'];
    const defaultOk = r1.staticRoutes.some((r) => r.dest === '0.0.0.0' && r.mask === '0.0.0.0' && r.nextHop === '203.0.113.1') && g0.up;
    if (targetIp === '8.8.8.8') {
      if (sourceId === 'R1') {
        if (defaultOk) success = true;
        else reason = 'R1 has no default route toward the ISP (203.0.113.1).';
      } else if (sourceId === 'R2') {
        if (!isOspfAdjacencyUp(r1)) reason = 'No route: R1 and R2 are not OSPF neighbors yet.';
        else if (!r1.ospf.defaultOriginate) reason = 'No default route in R2 table: R1 is not advertising one (default-information originate).';
        else if (!defaultOk) reason = 'R1 advertises a default route but has no static default toward the ISP.';
        else success = true;
      }
    }
  } else if (lab.id === 'lab-17-ntp-syslog') {
    if (sourceId === 'R1' && targetIp === '10.0.0.100') {
      if (devices.R1.interfaces['GigabitEthernet0/0'].up) success = true;
      else reason = 'R1 Gi0/0 is down.';
    }
  } else if (lab.id === 'lab-19-multifault') {
    const r1 = devices.R1;
    const g1 = r1.interfaces['GigabitEthernet0/1'];
    const routeOk = r1.staticRoutes.some((r) => r.dest === '172.16.50.0' && r.mask === '255.255.255.0' && r.nextHop === '10.0.1.2');
    const aclName = r1.interfaces['GigabitEthernet0/0'].aclIn;
    const aclBlocks = Boolean(aclName && (r1.acls[aclName] || []).some((rule) => rule.includes('deny icmp') || rule.includes('deny ip')));
    if (['172.16.50.10', '172.16.50.1'].includes(targetIp) && ['R1', 'PC1'].includes(sourceId)) {
      if (!g1.up) reason = 'R1 Gi0/1 (Primary WAN) is administratively down.';
      else if (!routeOk) reason = 'R1 has no route to 172.16.50.0/24 via 10.0.1.2 (check the next hop).';
      else if (sourceId === 'PC1' && aclBlocks) reason = `Packets from PC1 are dropped by inbound ACL ${aclName} on R1 Gi0/0.`;
      else success = true;
    }
  } else if (lab.id === 'lab-20-ipv6-eui64') {
    if (sourceId === 'R1' && targetIp.toLowerCase() === '2001:db8:1:12::2') {
      const g1 = devices.R1.interfaces['GigabitEthernet0/1'];
      if (devices.R1.ipv6Routing && g1.up && g1.ipv6 === '2001:db8:1:12::1/64') success = true;
      else reason = 'Enable ipv6 unicast-routing and set 2001:db8:1:12::1/64 on R1 Gi0/1.';
    }
  } else if (targetIp === '127.0.0.1') {
    success = true;
  }

  if (success) {
    lines.push('!!!!!', 'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/2/4 ms');
    if (!devices[sourceId].pingsOk.includes(targetIp.toLowerCase())) {
      devices[sourceId].pingsOk.push(targetIp.toLowerCase());
    }
  } else {
    lines.push('.....', `Success rate is 0 percent (0/5) — ${reason}`);
  }
  return lines;
}

/* =========================================================
 * Cisco IOS Command Processor
 * ========================================================= */
function executeCommand(lab, devices, deviceId, rawInput) {
  const dev = devices[deviceId];
  const cmd = rawInput.trim();
  const prompt = getPrompt(dev);

  if (!cmd) {
    dev.output.push(prompt);
    return;
  }

  dev.history.push(cmd);
  dev.output.push(`${prompt} ${cmd}`);

  const lower = cmd.toLowerCase();
  const tokens = lower.split(/\s+/);

  if (lower === 'clear') {
    dev.output = [];
    return;
  }

  /* PC Command Prompt */
  if (dev.kind === 'pc') {
    if (lower === 'ipconfig /renew') {
      if (lab.id === 'lab-4-dhcp') {
        const pool = devices.R1.dhcp.pools['LAN30'];
        const hasExcl = devices.R1.dhcp.excluded.some((e) => e.low === '192.168.30.1' && e.high === '192.168.30.10');
        if (pool && pool.network === '192.168.30.0' && pool.router === '192.168.30.1' && hasExcl) {
          dev.ip = '192.168.30.11';
          dev.mask = '255.255.255.0';
          dev.gateway = '192.168.30.1';
          dev.output.push('DHCP Discover -> Offer -> Request -> ACK received from 192.168.30.1', `Leased IPv4: ${dev.ip} / ${dev.mask}  GW: ${dev.gateway}  DNS: ${pool.dns || 'none'}`);
        } else {
          dev.output.push('DHCP request failed. Verify excluded-address (.1-.10) and pool LAN30 on R1-DHCP.');
        }
      } else {
        dev.output.push('Static IP configured on this host.');
      }
      return;
    }
    if (tokens[0] === 'ipconfig') {
      dev.output.push(`IP Address. . . . . . : ${dev.ip}`, `Subnet Mask / Prefix. : ${dev.mask}`, `Default Gateway . . . : ${dev.gateway}`);
    } else if (tokens[0] === 'ping' && tokens[1]) {
      dev.output.push(...runSimulatedPing(lab, devices, deviceId, tokens[1]));
    } else if (tokens[0] === '?' || tokens[0] === 'help') {
      dev.output.push('Commands: ipconfig, ipconfig /renew, ping <ip>, clear');
    } else {
      dev.output.push(`Unknown command "${cmd}". Try: ipconfig, ipconfig /renew, ping <ip>`);
    }
    return;
  }

  /* Context-sensitive ? help */
  if (lower === '?' || lower === 'help') {
    if (dev.mode === 'user') {
      dev.output.push('  enable          Turn on privileged commands', '  ping <ip>       Send ICMP echo messages', '  show ...        Show running system information');
    } else if (dev.mode === 'priv') {
      dev.output.push(
        '  configure terminal       Enter global configuration mode',
        '  show ip interface brief  Interface IP & status summary',
        '  show running-config      Current operating configuration',
        '  show vlan brief          VLAN database (switches)',
        '  show interfaces trunk    Active 802.1Q trunks',
        '  show etherchannel summary LACP/PAgP bundle status',
        '  show spanning-tree       STP mode & root bridge priorities',
        '  show standby brief       HSRP group status',
        '  show ip route / ipv6 route Routing tables',
        '  show ip ospf neighbor    OSPF neighbor table',
        '  show ip nat translations Active NAT/PAT table',
        '  show access-lists        Configured ACL entries',
        '  ping <ip>                Test reachability'
      );
    } else {
      dev.output.push(
        '  hostname <name>                      Set device name',
        '  interface <g0/0 | fa0/1 | po1>       Configure an interface',
        '  interface range g0/1-2               Configure interface range',
        '  vlan <id> / spanning-tree ...        Switch L2 configuration',
        '  ip route / ipv6 route / router ospf  Routing configuration',
        '  ip dhcp excluded-address / pool      DHCP server config',
        '  standby ... / channel-group ...      HSRP & EtherChannel',
        '  end / exit                           Leave current mode'
      );
    }
    return;
  }

  /* Global mode exits */
  if (lower === 'end' || lower === 'ctrl+z') {
    if (dev.mode !== 'user') dev.mode = 'priv';
    dev.currentIf = null;
    dev.currentIfRange = null;
    dev.currentVlan = null;
    dev.currentDhcpPool = null;
    return;
  }
  if (lower === 'exit') {
    if (['if', 'router', 'vlan', 'line', 'dhcp', 'acl'].includes(dev.mode)) {
      dev.mode = 'config';
      dev.currentAcl = null;
      dev.currentIf = null;
      dev.currentIfRange = null;
      dev.currentVlan = null;
      dev.currentDhcpPool = null;
    } else if (dev.mode === 'config') {
      dev.mode = 'priv';
    } else if (dev.mode === 'priv') {
      dev.mode = 'user';
    }
    return;
  }

  /* Support `do <command>` from config modes */
  if (tokens[0] === 'do' && dev.mode !== 'user' && dev.mode !== 'priv') {
    const savedMode = dev.mode;
    dev.mode = 'priv';
    executeCommand(lab, devices, deviceId, cmd.slice(3));
    dev.mode = savedMode;
    return;
  }

  /* User EXEC */
  if (dev.mode === 'user') {
    if (lower === 'en' || lower === 'enable') { dev.mode = 'priv'; return; }
    if (tokens[0] === 'ping' && tokens[1]) { dev.output.push(...runSimulatedPing(lab, devices, deviceId, tokens[1])); return; }
    if (tokens[0].startsWith('sh')) { handleShow(lab, devices, dev, tokens.slice(1)); return; }
    dev.output.push('% Invalid input detected. Type "enable" to enter privileged EXEC mode.');
    return;
  }

  /* Privileged EXEC */
  if (dev.mode === 'priv') {
    if (lower === 'conf t' || lower === 'configure terminal' || lower === 'conf term') {
      dev.mode = 'config';
      dev.output.push('Enter configuration commands, one per line. End with CNTL/Z or "end".');
      return;
    }
    if (['wr', 'write', 'write memory', 'copy run start', 'copy running-config startup-config'].includes(lower)) {
      dev.output.push('Building configuration...', '[OK]');
      return;
    }
    if (tokens[0] === 'ping' && tokens[1]) { dev.output.push(...runSimulatedPing(lab, devices, deviceId, tokens[1])); return; }
    if (tokens[0].startsWith('sh')) { handleShow(lab, devices, dev, tokens.slice(1)); return; }
    dev.output.push(`% Ambiguous or unrecognized command: "${cmd}"`);
    return;
  }

  /* Interface Range (e.g. `interface range g0/1-2`) */
  if (tokens[0].startsWith('int') && tokens[1] === 'range' && tokens[2]) {
    const rangeStr = tokens.slice(2).join('');
    const m = rangeStr.match(/^(g|gi|gig|gigabitethernet|f|fa|fastethernet)(\d+\/)(\d+)-(\d+)$/);
    if (m) {
      const prefix = m[1].startsWith('f') ? 'FastEthernet' : 'GigabitEthernet';
      const start = Number(m[3]);
      const end = Number(m[4]);
      const list = [];
      for (let i = start; i <= end; i++) {
        const name = `${prefix}${m[2]}${i}`;
        if (dev.interfaces[name]) list.push(name);
      }
      if (list.length > 0) {
        dev.mode = 'if';
        dev.currentIf = null;
        dev.currentIfRange = list;
        return;
      }
    }
    dev.output.push('% Invalid interface range. Example: interface range g0/1-2');
    return;
  }

  /* Single interface entry (works from config, if, vlan, dhcp, etc.) */
  if (tokens[0].startsWith('int') && tokens[1]) {
    const norm = normalizeInterfaceName(tokens.slice(1).join(''));
    if (!norm) {
      dev.output.push('% Invalid interface name. Example: interface g0/0, interface fa0/1, interface port-channel 1');
      return;
    }
    if (!dev.interfaces[norm]) {
      if ((norm.includes('.') && dev.kind === 'router') || (norm.startsWith('Port-channel') && dev.kind === 'switch') || (norm.startsWith('Vlan') && dev.kind === 'switch')) {
        if (norm.startsWith('Vlan')) {
          const svi = Number(norm.replace('Vlan', ''));
          if (!dev.vlans[svi]) dev.output.push(`% Warning: VLAN ${svi} does not exist yet; the SVI stays down until it does.`);
          dev.interfaces[norm] = { ip: '', mask: '', up: false, desc: '' };
        } else {
          dev.interfaces[norm] = norm.startsWith('Port-channel')
            ? { mode: 'dynamic auto', vlan: 1, up: true }
            : { ip: '', mask: '', ipv6: '', up: true, dot1q: null };
        }
      } else {
        dev.output.push(`% Interface ${norm} does not exist on ${dev.hostname}. Available: ${Object.keys(dev.interfaces).join(', ')}`);
        return;
      }
    }
    dev.mode = 'if';
    dev.currentIf = norm;
    dev.currentIfRange = null;
    return;
  }

  if (dev.kind === 'switch' && tokens[0] === 'vlan' && /^\d+$/.test(tokens[1] || '')) {
    const vid = Number(tokens[1]);
    if (!dev.vlans[vid]) dev.vlans[vid] = `VLAN${String(vid).padStart(4, '0')}`;
    dev.mode = 'vlan';
    dev.currentVlan = vid;
    return;
  }

  /* Global Config */
  if (dev.mode === 'config') {
    if (tokens[0] === 'hostname' && cmd.split(/\s+/)[1]) { dev.hostname = cmd.split(/\s+/)[1]; return; }

    /* Device hardening & management services */
    const words = cmd.split(/\s+/);
    if (tokens[0] === 'enable' && tokens[1] === 'secret' && words.length >= 3) {
      dev.enableSecret = words[words.length - 1];
      return;
    }
    if (lower === 'service password-encryption') { dev.pwEncryption = true; return; }
    if (lower === 'no service password-encryption') { dev.pwEncryption = false; return; }
    if (lower === 'no ip domain-lookup') { dev.domainLookup = false; return; }
    if (tokens[0] === 'banner' && tokens[1] === 'motd') {
      const bm = cmd.match(/^banner\s+motd\s+(\S)(.*)\1\s*$/i);
      if (bm && bm[2].trim()) {
        dev.banner = bm[2].trim();
      } else {
        dev.output.push('% Usage: banner motd #Authorized access only#  (wrap the text in a delimiter character)');
      }
      return;
    }
    if (tokens[0] === 'username' && words[1]) {
      if (tokens.includes('secret') || tokens.includes('password')) {
        dev.users[words[1]] = true;
      } else {
        dev.output.push('% Usage: username <name> secret <password>');
      }
      return;
    }
    if (tokens[0] === 'ip' && tokens[1] === 'default-gateway' && tokens[2]) { dev.defaultGateway = tokens[2]; return; }
    if (tokens[0] === 'ntp' && tokens[1] === 'server' && tokens[2]) {
      if (!dev.ntpServers.includes(tokens[2])) dev.ntpServers.push(tokens[2]);
      return;
    }
    if (tokens[0] === 'logging' && tokens[1] === 'host' && tokens[2]) {
      if (!dev.logHosts.includes(tokens[2])) dev.logHosts.push(tokens[2]);
      return;
    }
    if (tokens[0] === 'logging' && tokens[1] === 'trap' && tokens[2]) { dev.logTrap = tokens[2]; return; }
    if (lower.startsWith('service timestamps log')) { dev.timestamps = true; return; }
    if (tokens[0] === 'snmp-server' && tokens[1] === 'community' && words[2]) {
      const mode = (tokens[3] || 'ro').toLowerCase();
      if (!['ro', 'rw'].includes(mode)) {
        dev.output.push('% Usage: snmp-server community <string> ro|rw');
      } else {
        dev.snmp.push({ name: words[2], mode });
      }
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'ip' && tokens[1] === 'access-list' && ['standard', 'extended'].includes(tokens[2]) && words[3]) {
      dev.aclType = tokens[2];
      dev.currentAcl = words[3];
      if (!dev.acls[dev.currentAcl]) dev.acls[dev.currentAcl] = [];
      dev.mode = 'acl';
      return;
    }

    /* "no" forms used in troubleshooting labs */
    if (dev.kind === 'router' && tokens[0] === 'no' && tokens[1] === 'ip' && tokens[2] === 'route' && tokens[3] && tokens[4] && tokens[5]) {
      const before = dev.staticRoutes.length;
      dev.staticRoutes = dev.staticRoutes.filter((r) => !(r.dest === tokens[3] && r.mask === tokens[4] && r.nextHop === tokens[5]));
      if (dev.staticRoutes.length === before) dev.output.push('% No matching route to delete');
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'no' && tokens[1] === 'access-list' && tokens[2]) {
      if (dev.acls[tokens[2]]) delete dev.acls[tokens[2]];
      else dev.output.push(`% Access list ${tokens[2]} does not exist`);
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'ip' && tokens[1] === 'domain-name' && tokens[2]) { dev.domainName = cmd.split(/\s+/)[2]; return; }
    if (dev.kind === 'router' && lower.startsWith('crypto key generate rsa')) {
      if (!dev.domainName || dev.hostname === 'Router') {
        dev.output.push('% Please define a non-default hostname and ip domain-name first.');
      } else {
        dev.rsaKeys = true;
        dev.output.push(`The name for the keys will be: ${dev.hostname}.${dev.domainName}`, 'Generating 2048 bit RSA keys... [OK]');
      }
      return;
    }
    if (tokens[0] === 'line' && tokens[1] === 'vty') { dev.mode = 'line'; dev.currentLine = 'vty'; return; }
    if (tokens[0] === 'line' && (tokens[1] === 'console' || tokens[1] === 'con')) { dev.mode = 'line'; dev.currentLine = 'console'; return; }
    if (dev.kind === 'router' && tokens[0] === 'router' && tokens[1] === 'ospf' && /^\d+$/.test(tokens[2] || '')) {
      dev.ospf.processId = Number(tokens[2]);
      dev.mode = 'router';
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'ip' && tokens[1] === 'route' && tokens[2] && tokens[3] && tokens[4]) {
      const ad = tokens[5] ? Number(tokens[5]) : 1;
      dev.staticRoutes.push({ dest: tokens[2], mask: tokens[3], nextHop: tokens[4], ad });
      return;
    }
    if (dev.kind === 'router' && lower === 'ipv6 unicast-routing') {
      dev.ipv6Routing = true;
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'ipv6' && tokens[1] === 'route' && tokens[2] && tokens[3]) {
      dev.ipv6Routes.push({ prefix: tokens[2].toLowerCase(), nextHop: tokens[3].toLowerCase() });
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'ip' && tokens[1] === 'dhcp' && tokens[2] === 'excluded-address' && tokens[3]) {
      dev.dhcp.excluded.push({ low: tokens[3], high: tokens[4] || tokens[3] });
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'ip' && tokens[1] === 'dhcp' && tokens[2] === 'pool' && cmd.split(/\s+/)[3]) {
      const poolName = cmd.split(/\s+/)[3];
      if (!dev.dhcp.pools[poolName]) dev.dhcp.pools[poolName] = { network: '', mask: '', router: '', dns: '' };
      dev.currentDhcpPool = poolName;
      dev.mode = 'dhcp';
      return;
    }
    if (dev.kind === 'router' && tokens[0] === 'access-list' && tokens[1]) {
      const aclId = tokens[1];
      if (!dev.acls[aclId]) dev.acls[aclId] = [];
      dev.acls[aclId].push(tokens.slice(2).join(' '));
      return;
    }
    if (dev.kind === 'router' && lower.startsWith('ip nat inside source list')) {
      const m = lower.match(/^ip nat inside source list (\S+) interface (\S+) overload$/);
      if (m) {
        dev.nat = { overload: true, acl: m[1], outIf: normalizeInterfaceName(m[2]) || m[2] };
      } else {
        dev.output.push('% Syntax: ip nat inside source list <acl> interface <if> overload');
      }
      return;
    }
    if (dev.kind === 'switch' && lower === 'spanning-tree mode rapid-pvst') {
      dev.stp.mode = 'rapid-pvst';
      return;
    }
    if (dev.kind === 'switch' && lower.startsWith('spanning-tree vlan')) {
      const m = lower.match(/^spanning-tree vlan (\d+) root (primary|secondary)$/);
      if (m) {
        const vid = Number(m[1]);
        dev.stp.vlanPriority[vid] = m[2] === 'primary' ? 24576 : 28672;
        return;
      }
      const pm = lower.match(/^spanning-tree vlan (\d+) priority (\d+)$/);
      if (pm) {
        dev.stp.vlanPriority[Number(pm[1])] = Number(pm[2]);
        return;
      }
    }
    if (dev.kind === 'switch' && lower === 'ip dhcp snooping') { dev.dhcpSnooping.enabled = true; return; }
    if (dev.kind === 'switch' && lower.startsWith('ip dhcp snooping vlan')) {
      const vids = tokens.slice(4).join('').split(',').map(Number).filter(Boolean);
      vids.forEach((v) => { if (!dev.dhcpSnooping.vlans.includes(v)) dev.dhcpSnooping.vlans.push(v); });
      return;
    }
    dev.output.push(`% Unrecognized configuration command: "${cmd}"`);
    return;
  }

  /* DHCP Pool Config */
  if (dev.mode === 'dhcp') {
    const pool = dev.dhcp.pools[dev.currentDhcpPool];
    if (tokens[0] === 'network' && tokens[1] && tokens[2]) { pool.network = tokens[1]; pool.mask = tokens[2]; return; }
    if (tokens[0] === 'default-router' && tokens[1]) { pool.router = tokens[1]; return; }
    if (tokens[0] === 'dns-server' && tokens[1]) { pool.dns = tokens[1]; return; }
    dev.output.push('% In DHCP pool mode use: network <net> <mask>, default-router <ip>, dns-server <ip>, end');
    return;
  }

  /* Interface / Interface-Range Config */
  if (dev.mode === 'if') {
    const targetNames = dev.currentIfRange || [dev.currentIf];
    let handled = false;

    for (const ifName of targetNames) {
      const iface = dev.interfaces[ifName];
      if (!iface) continue;

      if (lower === 'no sh' || lower === 'no shutdown') {
        iface.up = true;
        dev.output.push(`%LINK-3-UPDOWN: Interface ${ifName}, changed state to up`);
        handled = true;
      } else if (lower === 'sh' || lower === 'shut' || lower === 'shutdown') {
        iface.up = false;
        dev.output.push(`%LINK-5-CHANGED: Interface ${ifName}, changed state to administratively down`);
        handled = true;
      } else if (tokens[0] === 'description' && cmd.split(/\s+/)[1]) {
        iface.desc = cmd.replace(/^description\s+/i, '');
        handled = true;
      } else if (dev.kind === 'router') {
        if (tokens[0].startsWith('encap') && tokens[1] === 'dot1q' && /^\d+$/.test(tokens[2] || '')) {
          iface.dot1q = Number(tokens[2]);
          handled = true;
        } else if (tokens[0] === 'ip' && tokens[1].startsWith('add') && tokens[2] && tokens[3]) {
          if (ifName.includes('.') && !iface.dot1q) {
            dev.output.push('% Configuring IP routing on a LAN subinterface is only allowed after "encapsulation dot1q <vlan>".');
            return;
          }
          iface.ip = tokens[2];
          iface.mask = tokens[3];
          handled = true;
        } else if (lower === 'no ip address') {
          iface.ip = '';
          iface.mask = '';
          handled = true;
        } else if (tokens[0] === 'no' && tokens[1] === 'ip' && tokens[2] === 'access-group') {
          delete iface.aclIn;
          handled = true;
        } else if (tokens[0] === 'ipv6' && tokens[1].startsWith('add') && tokens[2] && tokens[3] === 'link-local') {
          iface.linkLocal = tokens[2].toLowerCase();
          handled = true;
        } else if (tokens[0] === 'ipv6' && tokens[1].startsWith('add') && tokens[2] && tokens[3] === 'eui-64') {
          if (!iface.mac) {
            dev.output.push('% EUI-64 needs an interface MAC address; this interface has none.');
            return;
          }
          const prefixPart = tokens[2].split('/')[0].replace(/:+$/, '');
          iface.ipv6 = `${prefixPart}:${euiFromMac(iface.mac)}/64`;
          handled = true;
        } else if (tokens[0] === 'ipv6' && tokens[1].startsWith('add') && tokens[2]) {
          iface.ipv6 = tokens[2].toLowerCase();
          handled = true;
        } else if (lower === 'ip nat inside') { iface.nat = 'inside'; handled = true; }
        else if (lower === 'ip nat outside') { iface.nat = 'outside'; handled = true; }
        else if (tokens[0] === 'ip' && tokens[1] === 'access-group' && tokens[2] && tokens[3] === 'in') {
          iface.aclIn = cmd.split(/\s+/)[2];
          handled = true;
        } else if (lower === 'standby version 2') {
          dev.hsrp.version = 2;
          handled = true;
        } else if (tokens[0] === 'standby' && /^\d+$/.test(tokens[1] || '')) {
          dev.hsrp.group = Number(tokens[1]);
          if (tokens[2] === 'ip' && tokens[3]) { dev.hsrp.vip = tokens[3]; handled = true; }
          else if (tokens[2] === 'priority' && tokens[3]) { dev.hsrp.priority = Number(tokens[3]); handled = true; }
          else if (tokens[2] === 'preempt') { dev.hsrp.preempt = true; handled = true; }
        }
      } else if (dev.kind === 'switch') {
        if (ifName.startsWith('Vlan') && tokens[0] === 'ip' && tokens[1].startsWith('add') && tokens[2] && tokens[3]) {
          iface.ip = tokens[2];
          iface.mask = tokens[3];
          handled = true;
        } else if (lower.startsWith('switchport trunk allowed vlan') && tokens[tokens.length - 1]) {
          iface.allowedVlans = tokens[tokens.length - 1];
          handled = true;
        } else if (lower === 'switchport nonegotiate') { iface.nonegotiate = true; handled = true; }
        else if (lower === 'switchport mode access' || lower === 'sw mode acc') { iface.mode = 'access'; handled = true; }
        else if (lower === 'switchport mode trunk' || lower === 'sw mode trunk') { iface.mode = 'trunk'; handled = true; }
        else if (lower.startsWith('switchport access vlan') || lower.startsWith('sw acc vlan')) {
          const vid = Number(tokens[tokens.length - 1]);
          if (vid) {
            if (!dev.vlans[vid]) dev.vlans[vid] = `VLAN${String(vid).padStart(4, '0')}`;
            iface.vlan = vid;
          }
          handled = true;
        } else if (lower.startsWith('switchport trunk native vlan') || lower.startsWith('sw trunk native vlan')) {
          const vid = Number(tokens[tokens.length - 1]);
          if (vid) iface.nativeVlan = vid;
          handled = true;
        } else if (tokens[0] === 'channel-group' && /^\d+$/.test(tokens[1] || '') && tokens[2] === 'mode' && tokens[3]) {
          const grp = Number(tokens[1]);
          iface.channelGroup = grp;
          iface.channelMode = tokens[3];
          const poName = `Port-channel${grp}`;
          if (!dev.interfaces[poName]) {
            dev.interfaces[poName] = { mode: 'dynamic auto', vlan: 1, up: true };
            dev.output.push(`Creating a port-channel interface ${poName}`);
          }
          handled = true;
        } else if (lower === 'switchport port-security') { iface.portSec = true; handled = true; }
        else if (lower.startsWith('switchport port-security maximum')) { iface.maxMac = Number(tokens[tokens.length - 1]) || 1; handled = true; }
        else if (lower === 'switchport port-security mac-address sticky') { iface.sticky = true; handled = true; }
        else if (lower.startsWith('switchport port-security violation')) { iface.violation = tokens[tokens.length - 1]; handled = true; }
        else if (lower === 'spanning-tree portfast') { iface.portfast = true; handled = true; }
        else if (lower === 'spanning-tree bpduguard enable') { iface.bpduGuard = true; handled = true; }
        else if (lower === 'ip dhcp snooping trust') { iface.dhcpTrust = true; handled = true; }
      }
    }

    if (!handled) dev.output.push(`% Unrecognized interface command: "${cmd}"`);
    return;
  }

  /* VLAN Config */
  if (dev.mode === 'vlan') {
    if (tokens[0] === 'name' && cmd.split(/\s+/)[1]) { dev.vlans[dev.currentVlan] = cmd.split(/\s+/)[1]; return; }
    dev.output.push('% In VLAN mode use: name <vlan-name> or exit');
    return;
  }

  /* Router OSPF Config */
  if (dev.mode === 'router') {
    if (tokens[0] === 'router-id' && tokens[1]) { dev.ospf.routerId = tokens[1]; return; }
    if (tokens[0] === 'network' && tokens[1] && tokens[2] && tokens[3] === 'area' && tokens[4]) {
      const entry = `${tokens[1]} ${tokens[2]} area ${tokens[4]}`;
      if (!dev.ospf.networks.includes(entry)) dev.ospf.networks.push(entry);
      if (isOspfAdjacencyUp(dev)) {
        dev.output.push('%OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on GigabitEthernet0/1 from LOADING to FULL, Loading Done');
      }
      return;
    }
    if (lower === 'default-information originate' || lower === 'default-information originate always') {
      dev.ospf.defaultOriginate = true;
      return;
    }
    if (tokens[0] === 'passive-interface' && tokens[1]) {
      const norm = normalizeInterfaceName(tokens[1]) || tokens[1];
      if (!dev.ospf.passive.includes(norm)) dev.ospf.passive.push(norm);
      return;
    }
    dev.output.push('% In router OSPF mode use: router-id <ip>, network <net> <wild> area 0, passive-interface <if>, default-information originate');
    return;
  }

  /* Line VTY Config */
  if (dev.mode === 'line') {
    const line = dev.lines[dev.currentLine] || dev.lines.vty;
    const lineWords = cmd.split(/\s+/);
    if (lower === 'transport input ssh') { dev.vtyTransport = 'ssh'; return; }
    if (lower === 'login local') { line.login = 'local'; dev.output.push('Local authentication enabled on this line.'); return; }
    if (lower === 'login') { line.login = 'password'; return; }
    if (tokens[0] === 'password' && lineWords[1]) { line.password = lineWords[lineWords.length - 1]; return; }
    if (lower === 'logging synchronous') { line.loggingSync = true; return; }
    if (tokens[0] === 'exec-timeout') { line.execTimeout = tokens.slice(1).join(' '); return; }
    if (tokens[0] === 'access-class' && lineWords[1] && tokens[2] === 'in') {
      line.accessClass = lineWords[1];
      return;
    }
    dev.output.push('% In line mode use: password <pw>, login [local], logging synchronous, exec-timeout <m> <s>, access-class <acl> in, transport input ssh, end');
    return;
  }

  /* Named ACL Config */
  if (dev.mode === 'acl') {
    if (/^(\d+\s+)?(permit|deny|remark)\b/.test(lower)) {
      dev.acls[dev.currentAcl].push(lower.replace(/^\d+\s+/, ''));
      return;
    }
    dev.output.push('% In ACL mode use: permit ... | deny ... (for example "permit 192.168.10.0 0.0.0.255"), exit');
    return;
  }
}

/* =========================================================
 * Cisco IOS `show` Commands
 * ========================================================= */
function handleShow(lab, devices, dev, args) {
  const joined = args.join(' ');

  if (joined.startsWith('ip int')) {
    dev.output.push('Interface              IP-Address      OK? Method Status                Protocol');
    Object.entries(dev.interfaces).forEach(([name, info]) => {
      const ip = info.ip || 'unassigned';
      const st = info.up ? 'up' : 'administratively down';
      const pr = info.up ? 'up' : 'down';
      dev.output.push(`${name.padEnd(23)}${ip.padEnd(16)}YES manual ${st.padEnd(22)}${pr}`);
    });
    return;
  }

  if (joined.startsWith('ipv6 int')) {
    Object.entries(dev.interfaces).forEach(([name, info]) => {
      dev.output.push(`${name} [${info.up ? 'up/up' : 'down/down'}]`);
      const linkLocal = info.linkLocal || (info.mac ? `fe80::${euiFromMac(info.mac)}` : 'fe80::1');
      if (info.ipv6) dev.output.push(`    ${linkLocal.toUpperCase()}`, `    ${info.ipv6.toUpperCase()}`);
      else dev.output.push('    unassigned');
    });
    return;
  }

  if (joined.startsWith('ipv6 route')) {
    dev.output.push('IPv6 Routing Table — Codes: C - Connected, S - Static');
    Object.entries(dev.interfaces).forEach(([name, info]) => {
      if (info.ipv6) dev.output.push(`C   ${info.ipv6.toUpperCase()} via ${name}, directly connected`);
    });
    (dev.ipv6Routes || []).forEach((r) => {
      dev.output.push(`S   ${r.prefix.toUpperCase()} [1/0] via ${r.nextHop.toUpperCase()}`);
    });
    return;
  }

  if (joined.startsWith('vlan')) {
    if (dev.kind !== 'switch') { dev.output.push('% VLAN database is only available on switches.'); return; }
    dev.output.push('VLAN Name                             Status    Ports');
    dev.output.push('---- -------------------------------- --------- -------------------------------');
    Object.entries(dev.vlans).forEach(([vid, name]) => {
      const ports = Object.entries(dev.interfaces)
        .filter(([, inf]) => inf.mode !== 'trunk' && Number(inf.vlan) === Number(vid))
        .map(([n]) => n.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi'))
        .join(', ');
      dev.output.push(`${String(vid).padEnd(5)}${name.padEnd(33)}active    ${ports}`);
    });
    return;
  }

  if (joined.startsWith('int') && joined.includes('trunk')) {
    const trunks = Object.entries(dev.interfaces).filter(([, inf]) => inf.mode === 'trunk');
    if (trunks.length === 0) { dev.output.push('No active 802.1Q trunk ports configured.'); return; }
    dev.output.push('Port        Mode         Encapsulation  Status        Native vlan');
    trunks.forEach(([name, inf]) => {
      dev.output.push(`${name.replace('GigabitEthernet', 'Gi').replace('Port-channel', 'Po').padEnd(12)}${inf.nonegotiate ? 'nonegotiate ' : 'on           '}802.1q         trunking      ${inf.nativeVlan || 1}`);
    });
    dev.output.push('', 'Port        Vlans allowed on trunk');
    trunks.forEach(([name, inf]) => {
      dev.output.push(`${name.replace('GigabitEthernet', 'Gi').replace('Port-channel', 'Po').padEnd(12)}${inf.allowedVlans || '1-4094'}`);
    });
    return;
  }

  if (joined.startsWith('etherchannel')) {
    const bundled = isLacpBundled(dev);
    dev.output.push('Group  Port-channel  Protocol    Ports');
    dev.output.push('------+-------------+-----------+------------------------');
    if (bundled) {
      dev.output.push('1      Po1(SU)        LACP       Gi0/1(P) Gi0/2(P)');
    } else {
      dev.output.push('No active EtherChannel bundles formed yet.');
    }
    return;
  }

  if (joined.startsWith('spanning-tree')) {
    if (dev.kind !== 'switch') { dev.output.push('% Spanning-tree is only available on switches.'); return; }
    dev.output.push(`Spanning tree enabled protocol ${dev.stp.mode}`);
    Object.entries(dev.stp.vlanPriority).forEach(([vid, pri]) => {
      dev.output.push(`  VLAN${String(vid).padStart(4, '0')}  Bridge Priority: ${pri + Number(vid)} (base ${pri} + sys-id ${vid})`);
    });
    return;
  }

  if (joined.startsWith('standby')) {
    if (dev.hsrp?.group) {
      const state = isHsrpActive(dev) ? 'Active' : 'Standby';
      dev.output.push('Interface   Grp  Pri P State   Active          Standby         Virtual IP');
      dev.output.push(`Gi0/0       ${String(dev.hsrp.group).padEnd(4)} ${String(dev.hsrp.priority).padEnd(3)} ${dev.hsrp.preempt ? 'P' : ' '} ${state.padEnd(7)} ${state === 'Active' ? 'local          ' : '192.168.10.2   '} ${state === 'Active' ? '192.168.10.2   ' : 'local          '} ${dev.hsrp.vip}`);
    } else {
      dev.output.push('No HSRP groups configured.');
    }
    return;
  }

  if (joined.startsWith('ip ospf nei')) {
    if (dev.kind === 'router' && isOspfAdjacencyUp(dev)) {
      dev.output.push('Neighbor ID     Pri   State           Dead Time   Address         Interface');
      dev.output.push('2.2.2.2           1   FULL/DR         00:00:36    10.0.12.2       GigabitEthernet0/1');
    } else {
      dev.output.push('No OSPF neighbors in table.');
    }
    return;
  }

  if (joined.startsWith('ip route')) {
    dev.output.push('Codes: C - connected, S - static, S* - candidate default, O - OSPF');
    Object.entries(dev.interfaces).forEach(([name, inf]) => {
      if (inf.ip && inf.up) dev.output.push(`C    ${inf.ip} (${inf.mask}) is directly connected, ${name}`);
    });
    (dev.staticRoutes || []).forEach((r) => {
      const code = r.dest === '0.0.0.0' ? 'S*  ' : 'S   ';
      dev.output.push(`${code} ${r.dest} (${r.mask}) [${r.ad}/0] via ${r.nextHop}`);
    });
    if (lab.id === 'lab-8-ospf' && dev.hostname === 'R1' && isOspfAdjacencyUp(dev)) {
      dev.output.push('O    192.168.20.0/24 [110/2] via 10.0.12.2, 00:01:12, GigabitEthernet0/1');
    }
    if (lab.id === 'lab-16-ospf-default' && dev.hostname === 'R2' && isOspfAdjacencyUp(devices.R1) && devices.R1.ospf.defaultOriginate) {
      dev.output.push('O*E2 0.0.0.0/0 [110/1] via 10.0.12.1, 00:00:21, GigabitEthernet0/1');
    }
    return;
  }

  if (joined.startsWith('ntp')) {
    if (dev.ntpServers.length > 0) {
      dev.output.push(`Clock is synchronized, stratum 3, reference is ${dev.ntpServers[0]}`, 'nominal freq is 250.0000 Hz, actual freq is 250.0000 Hz');
    } else {
      dev.output.push('Clock is unsynchronized, stratum 16, no reference clock');
    }
    return;
  }

  if (joined.startsWith('logging')) {
    dev.output.push(`Syslog logging: enabled`, `    Trap logging: level ${dev.logTrap || 'informational'}`);
    if (dev.logHosts.length === 0) dev.output.push('    No syslog hosts configured.');
    dev.logHosts.forEach((h) => dev.output.push(`    Logging to ${h} (udp port 514)`));
    dev.output.push(`    Timestamps: ${dev.timestamps ? 'datetime msec' : 'uptime (default)'}`);
    return;
  }

  if (joined.startsWith('snmp')) {
    if (dev.snmp.length === 0) { dev.output.push('%SNMP agent not enabled'); return; }
    dev.snmp.forEach((c) => dev.output.push(`Community name: ${c.name}  Access: ${c.mode === 'rw' ? 'read-write' : 'read-only'}`));
    return;
  }

  if (joined.startsWith('ip nat trans')) {
    if (dev.nat?.overload) {
      dev.output.push('Pro Inside global      Inside local       Outside local      Outside global');
      dev.output.push('icmp 203.0.113.2:1024  192.168.10.10:1    8.8.8.8:1          8.8.8.8:1');
    } else {
      dev.output.push('No active NAT translations.');
    }
    return;
  }

  if (joined.startsWith('access-list') || joined.startsWith('ip access')) {
    const keys = Object.keys(dev.acls || {});
    if (keys.length === 0) { dev.output.push('No access lists configured.'); return; }
    keys.forEach((id) => {
      dev.output.push(`IP access list ${id}`);
      dev.acls[id].forEach((rule, i) => dev.output.push(`    ${(i + 1) * 10} ${rule}`));
    });
    return;
  }

  if (joined.startsWith('port-security')) {
    const p = dev.interfaces['FastEthernet0/1'];
    if (!p) { dev.output.push('No Port Security interfaces found.'); return; }
    dev.output.push(
      `Port Security              : ${p.portSec ? 'Enabled' : 'Disabled'}`,
      `Violation Mode             : ${p.violation || 'Shutdown'}`,
      `Maximum MAC Addresses      : ${p.maxMac || 1}`,
      `Sticky MAC Learning        : ${p.sticky ? 'Enabled' : 'Disabled'}`
    );
    return;
  }

  if (joined.startsWith('run')) {
    dev.output.push(`hostname ${dev.hostname}`);
    if (dev.enableSecret) dev.output.push('enable secret 5 $1$mERr$hx5rVt7rPNoS4wqbXKX7m0');
    if (dev.pwEncryption) dev.output.push('service password-encryption');
    if (dev.timestamps) dev.output.push('service timestamps log datetime msec');
    if (dev.domainLookup === false) dev.output.push('no ip domain-lookup');
    Object.keys(dev.users).forEach((u) => dev.output.push(`username ${u} secret 5 $1$Xk3p$Qm1W0nN2yR8cT5vLZs9aB.`));
    if (dev.banner) dev.output.push(`banner motd ^C${dev.banner}^C`);
    dev.ntpServers.forEach((s) => dev.output.push(`ntp server ${s}`));
    dev.logHosts.forEach((h) => dev.output.push(`logging host ${h}`));
    if (dev.logTrap) dev.output.push(`logging trap ${dev.logTrap}`);
    dev.snmp.forEach((c) => dev.output.push(`snmp-server community ${c.name} ${c.mode.toUpperCase()}`));
    if (dev.defaultGateway) dev.output.push(`ip default-gateway ${dev.defaultGateway}`);
    Object.entries(dev.acls || {}).forEach(([name, rules]) => {
      if (/^\d+$/.test(name)) rules.forEach((r) => dev.output.push(`access-list ${name} ${r}`));
      else {
        dev.output.push(`ip access-list ${name}`);
        rules.forEach((r) => dev.output.push(` ${r}`));
      }
    });
    if (dev.ipv6Routing) dev.output.push('ipv6 unicast-routing');
    if (dev.domainName) dev.output.push(`ip domain-name ${dev.domainName}`);
    if (dev.stp?.mode === 'rapid-pvst') dev.output.push('spanning-tree mode rapid-pvst');
    if (dev.dhcpSnooping?.enabled) dev.output.push('ip dhcp snooping', `ip dhcp snooping vlan ${dev.dhcpSnooping.vlans.join(',')}`);
    Object.entries(dev.interfaces).forEach(([name, inf]) => {
      dev.output.push(`interface ${name}`);
      if (inf.desc) dev.output.push(` description ${inf.desc}`);
      if (inf.dot1q) dev.output.push(` encapsulation dot1Q ${inf.dot1q}`);
      if (inf.ip) dev.output.push(` ip address ${inf.ip} ${inf.mask}`);
      if (inf.ipv6) dev.output.push(` ipv6 address ${inf.ipv6}`);
      if (inf.nat) dev.output.push(` ip nat ${inf.nat}`);
      if (inf.aclIn) dev.output.push(` ip access-group ${inf.aclIn} in`);
      if (inf.mode) dev.output.push(` switchport mode ${inf.mode}`);
      if (inf.mode === 'access' && inf.vlan) dev.output.push(` switchport access vlan ${inf.vlan}`);
      if (inf.mode === 'trunk' && inf.nativeVlan) dev.output.push(` switchport trunk native vlan ${inf.nativeVlan}`);
      if (inf.mode === 'trunk' && inf.allowedVlans && inf.allowedVlans !== '1-4094') dev.output.push(` switchport trunk allowed vlan ${inf.allowedVlans}`);
      if (inf.nonegotiate) dev.output.push(' switchport nonegotiate');
      if (inf.channelGroup) dev.output.push(` channel-group ${inf.channelGroup} mode ${inf.channelMode}`);
      if (inf.portSec) dev.output.push(` switchport port-security (max ${inf.maxMac}, ${inf.violation})`);
      if (inf.up === false) dev.output.push(' shutdown');
    });
    const conLine = dev.lines.console;
    if (conLine.password || conLine.login || conLine.loggingSync) {
      dev.output.push('line con 0');
      if (conLine.password) dev.output.push(dev.pwEncryption ? ' password 7 0822455D0A16' : ` password ${conLine.password}`);
      if (conLine.loggingSync) dev.output.push(' logging synchronous');
      if (conLine.login) dev.output.push(conLine.login === 'local' ? ' login local' : ' login');
    }
    const vtyLine = dev.lines.vty;
    if (vtyLine.accessClass || vtyLine.password || dev.vtyTransport === 'ssh') {
      dev.output.push('line vty 0 15');
      if (vtyLine.accessClass) dev.output.push(` access-class ${vtyLine.accessClass} in`);
      if (vtyLine.password) dev.output.push(dev.pwEncryption ? ' password 7 0822455D0A16' : ` password ${vtyLine.password}`);
      if (dev.vtyTransport === 'ssh') dev.output.push(' transport input ssh');
    }
    return;
  }

  dev.output.push('% Try: show ip interface brief, show running-config, show vlan brief, show interfaces trunk, show etherchannel summary, show spanning-tree, show standby brief, show ip route, show ipv6 route, show ip access-lists, show ntp status, show logging, show snmp');
}

/* =========================================================
 * Authentic Cisco Packet Tracer 3D Shaded SVG Device Icons
 * ========================================================= */
function getDeviceModelTag(type) {
  if (type === 'router') return '1841';
  if (type === 'switch') return '2960-24TT';
  if (type === 'server') return 'Server-PT';
  if (type === 'cloud') return 'Cloud-PT';
  return 'PC-PT';
}

function renderDeviceArtwork(node) {
  const { x, y, type } = node;

  if (type === 'router') {
    /* Classic Cisco 1841/2911 3D shaded teal cylinder with 4-way white arrows */
    return `
      <g transform="translate(${x}, ${y})" class="pt-icon">
        <ellipse cx="0" cy="14" rx="27" ry="9" fill="url(#pt-shadow)" opacity="0.32" />
        <path d="M-26,-8 L-26,10 A26,9.5 0 0,0 26,10 L26,-8 Z" fill="url(#pt-cyl-body)" stroke="var(--pt-teal-dark)" stroke-width="0.9" />
        <ellipse cx="0" cy="-8" rx="26" ry="9.5" fill="url(#pt-top-face)" stroke="var(--pt-teal-dark)" stroke-width="0.9" />
        <!-- Left-to-center arrow -->
        <path d="M-19,-9.5 L-7,-7 L-9.5,-5.3 L-4,-5.8 L-7,-9.2 L-8.5,-7.6 L-19,-10.2 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.65" stroke-linejoin="round" />
        <!-- Right-to-center arrow -->
        <path d="M19,-6.5 L7,-9 L9.5,-10.7 L4,-10.2 L7,-6.8 L8.5,-8.4 L19,-5.8 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.65" stroke-linejoin="round" />
        <!-- Center-to-top-right arrow -->
        <path d="M1,-10.2 L8,-14.6 L5.2,-15.2 L12.5,-15.8 L11,-12.5 L8.8,-13.8 L2.5,-9.6 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.65" stroke-linejoin="round" />
        <!-- Center-to-bottom-left arrow -->
        <path d="M-1,-5.8 L-8,-1.4 L-5.2,-0.8 L-12.5,-0.2 L-11,-3.5 L-8.8,-2.2 L-2.5,-6.4 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.65" stroke-linejoin="round" />
      </g>
    `;
  }

  if (type === 'switch') {
    /* Classic Cisco 2960-24TT 3D isometric teal switch with 4 alternating white arrows */
    return `
      <g transform="translate(${x}, ${y})" class="pt-icon">
        <polygon points="-29,12 19,12 31,1 -17,1" fill="url(#pt-shadow)" opacity="0.24" />
        <!-- Top isometric face -->
        <polygon points="-28,-4 -15,-16 30,-16 17,-4" fill="url(#pt-top-face)" stroke="var(--pt-teal-dark)" stroke-width="0.9" stroke-linejoin="round" />
        <!-- Front face -->
        <rect x="-28" y="-4" width="45" height="14" fill="url(#pt-front-face)" stroke="var(--pt-teal-dark)" stroke-width="0.9" />
        <!-- Right side depth -->
        <polygon points="17,-4 30,-16 30,-2 17,10" fill="url(#pt-side-face)" stroke="var(--pt-teal-deep)" stroke-width="0.9" stroke-linejoin="round" />
        <!-- 4 alternating Cisco switch arrows on top face -->
        <path d="M-12,-12.5 L2,-12.5 L0,-14.2 L5.5,-12 L0,-9.8 L2,-11.5 L-12,-11.5 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.55" stroke-linejoin="round" />
        <path d="M20,-13.2 L6,-13.2 L8,-14.9 L2.5,-12.7 L8,-10.5 L6,-12.2 L20,-12.2 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.55" stroke-linejoin="round" />
        <path d="M-16,-7.5 L-2,-7.5 L-4,-9.2 L1.5,-7 L-4,-4.8 L-2,-6.5 L-16,-6.5 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.55" stroke-linejoin="round" />
        <path d="M16,-8.2 L2,-8.2 L4,-9.9 L-1.5,-7.7 L4,-5.5 L2,-7.2 L16,-7.2 Z" fill="var(--pt-arrow)" stroke="var(--pt-teal-deep)" stroke-width="0.55" stroke-linejoin="round" />
      </g>
    `;
  }

  if (type === 'server') {
    /* Classic Cisco Server-PT upright 3D shaded tower */
    return `
      <g transform="translate(${x}, ${y})" class="pt-icon">
        <polygon points="-14,17 10,17 17,11 -7,11" fill="url(#pt-shadow)" opacity="0.25" />
        <!-- Top bevel -->
        <polygon points="-13,-21 -6,-26 17,-26 10,-21" fill="url(#pt-top-face)" stroke="var(--pt-teal-dark)" stroke-width="0.9" stroke-linejoin="round" />
        <!-- Front tower face -->
        <rect x="-13" y="-21" width="23" height="36" fill="url(#pt-front-face)" stroke="var(--pt-teal-dark)" stroke-width="0.9" />
        <!-- Right shaded depth -->
        <polygon points="10,-21 17,-26 17,10 10,15" fill="url(#pt-side-face)" stroke="var(--pt-teal-deep)" stroke-width="0.9" stroke-linejoin="round" />
        <!-- Optical drive bay & front detail -->
        <rect x="-10" y="-17" width="12" height="3.5" fill="var(--pt-teal-highlight)" stroke="var(--pt-teal-dark)" stroke-width="0.6" />
        <line x1="-10" y1="11" x2="7" y2="11" stroke="var(--pt-teal-deep)" stroke-width="0.9" />
        <circle cx="5.5" cy="-15.2" r="1.3" fill="var(--color-pass)" />
      </g>
    `;
  }

  if (type === 'cloud') {
    /* Shaded Cisco Cloud-PT WAN silhouette */
    return `
      <g transform="translate(${x}, ${y})" class="pt-icon">
        <path d="M-24,10 C-33,10 -35,-3 -25,-7 C-23,-19 -7,-22 2,-14 C10,-22 27,-18 27,-5 C35,-3 35,10 23,10 Z" fill="url(#pt-top-face)" stroke="var(--pt-teal-dark)" stroke-width="1.2" stroke-linejoin="round" />
        <path d="M-12,0 L12,0" stroke="var(--pt-teal-deep)" stroke-width="1.2" stroke-dasharray="3 2" />
      </g>
    `;
  }

  /* Classic Cisco PC-PT: 3D monitor + pale screen + desktop box + keyboard + mouse */
  return `
    <g transform="translate(${x}, ${y})" class="pt-icon">
      <!-- Monitor top bevel -->
      <polygon points="-19,-22 -14,-26 19,-26 14,-22" fill="url(#pt-top-face)" stroke="var(--pt-teal-dark)" stroke-width="0.85" stroke-linejoin="round" />
      <!-- Monitor right side -->
      <polygon points="14,-22 19,-26 19,-4 14,0" fill="url(#pt-side-face)" stroke="var(--pt-teal-deep)" stroke-width="0.85" stroke-linejoin="round" />
      <!-- Monitor front bezel -->
      <rect x="-19" y="-22" width="33" height="22" rx="1.5" fill="url(#pt-front-face)" stroke="var(--pt-teal-dark)" stroke-width="0.85" />
      <!-- Pale ice-blue CRT/LCD screen -->
      <rect x="-15.5" y="-18.5" width="26" height="15" rx="1.2" fill="var(--pt-screen)" stroke="var(--pt-teal-dark)" stroke-width="0.7" />
      <!-- Desktop base unit under monitor -->
      <polygon points="-18,1 14,1 18,-2 -14,-2" fill="url(#pt-top-face)" stroke="var(--pt-teal-dark)" stroke-width="0.75" />
      <rect x="-18" y="1" width="32" height="6" fill="url(#pt-front-face)" stroke="var(--pt-teal-dark)" stroke-width="0.8" />
      <polygon points="14,1 18,-2 18,4 14,7" fill="url(#pt-side-face)" stroke="var(--pt-teal-deep)" stroke-width="0.8" />
      <!-- Angled keyboard -->
      <polygon points="-23,14 11,14 15,9 -19,9" fill="url(#pt-top-face)" stroke="var(--pt-teal-dark)" stroke-width="0.8" stroke-linejoin="round" />
      <!-- Mouse & cord -->
      <path d="M18,5 C23,4 25,7 22,10" fill="none" stroke="var(--pt-teal-dark)" stroke-width="0.8" />
      <ellipse cx="21" cy="12" rx="4.2" ry="2.6" fill="url(#pt-front-face)" stroke="var(--pt-teal-dark)" stroke-width="0.8" />
    </g>
  `;
}

function renderTopologySvg(lab, devices, selectedId) {
  const nodeMap = Object.fromEntries(lab.nodes.map((n) => [n.id, n]));

  const linksSvg = lab.links
    .map((lnk) => {
      const a = nodeMap[lnk.from];
      const b = nodeMap[lnk.to];
      const up = lnk.check(devices);
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2 - 10;

      /* Packet Tracer-style green/red link status triangles near each endpoint */
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const dot1x = a.x + ux * 42;
      const dot1y = a.y + uy * 42;
      const dot2x = b.x - ux * 42;
      const dot2y = b.y - uy * 42;

      return `
        <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="topo-link ${up ? 'is-up' : 'is-down'}" />
        <circle cx="${dot1x}" cy="${dot1y}" r="4.2" class="topo-link-dot ${up ? 'is-up' : 'is-down'}" />
        <circle cx="${dot2x}" cy="${dot2y}" r="4.2" class="topo-link-dot ${up ? 'is-up' : 'is-down'}" />
        <text x="${midX}" y="${midY}" text-anchor="middle" class="topo-link-label">${lnk.label}</text>
      `;
    })
    .join('');

  const nodesSvg = lab.nodes
    .map((n) => {
      const isSel = n.id === selectedId;
      const model = getDeviceModelTag(n.type);
      return `
        <g class="topo-node ${isSel ? 'is-selected' : ''}" data-select-device="${n.id}" tabindex="0" role="button" aria-label="Open CLI console for ${n.label}">
          <rect x="${n.x - 42}" y="${n.y - 32}" width="84" height="54" rx="6" class="topo-node__select" />
          ${renderDeviceArtwork(n)}
          <text x="${n.x}" y="${n.y + 30}" text-anchor="middle" class="topo-node__model">${model}</text>
          <text x="${n.x}" y="${n.y + 44}" text-anchor="middle" class="topo-node__name">${n.label}</text>
          <text x="${n.x}" y="${n.y + 57}" text-anchor="middle" class="topo-node__sub">${n.sub}</text>
        </g>
      `;
    })
    .join('');

  return `
    <svg class="topo-svg" viewBox="0 0 700 255" role="img" aria-label="Interactive network topology for ${lab.title}">
      <defs>
        <pattern id="pt-grid" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="0.85" class="topo-grid-dot" />
        </pattern>
        <linearGradient id="pt-cyl-body" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="var(--pt-teal-dark)" />
          <stop offset="28%" stop-color="var(--pt-teal-highlight)" />
          <stop offset="65%" stop-color="var(--pt-teal-mid)" />
          <stop offset="100%" stop-color="var(--pt-teal-deep)" />
        </linearGradient>
        <linearGradient id="pt-top-face" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--pt-teal-highlight)" />
          <stop offset="100%" stop-color="var(--pt-teal-light)" />
        </linearGradient>
        <linearGradient id="pt-front-face" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="var(--pt-teal-light)" />
          <stop offset="100%" stop-color="var(--pt-teal-mid)" />
        </linearGradient>
        <linearGradient id="pt-side-face" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="var(--pt-teal-dark)" />
          <stop offset="100%" stop-color="var(--pt-teal-deep)" />
        </linearGradient>
        <radialGradient id="pt-shadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="var(--color-ink)" stop-opacity="0.7" />
          <stop offset="100%" stop-color="var(--color-ink)" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width="700" height="255" fill="url(#pt-grid)" />
      ${linksSvg}
      ${nodesSvg}
    </svg>
  `;
}

/* =========================================================
 * Lab Workspace UI Renderer & Controller
 * ========================================================= */
const labRuntime = {
  activeLabId: CCNA_LABS[0].id,
  levelFilter: 'all',
  devices: null,
  selectedDeviceId: null,
  showSolution: false,
  historyCursor: -1,
  completedLabs: loadCompletedLabs()
};

function loadLab(labId) {
  const lab = CCNA_LABS.find((l) => l.id === labId) || CCNA_LABS[0];
  labRuntime.activeLabId = lab.id;
  labRuntime.devices = lab.createDevices();
  labRuntime.selectedDeviceId = lab.defaultDevice;
  labRuntime.showSolution = false;
  labRuntime.historyCursor = -1;
}

export function renderLabWorkspace(container) {
  if (!container) return;
  if (!labRuntime.devices) loadLab(labRuntime.activeLabId);

  const lab = CCNA_LABS.find((l) => l.id === labRuntime.activeLabId) || CCNA_LABS[0];
  const dev = labRuntime.devices[labRuntime.selectedDeviceId];

  const objResults = lab.objectives.map((o) => ({ ...o, done: o.check(labRuntime.devices) }));
  const doneCount = objResults.filter((o) => o.done).length;
  const allDone = doneCount === objResults.length;

  if (allDone && !labRuntime.completedLabs.includes(lab.id)) {
    labRuntime.completedLabs.push(lab.id);
    saveCompletedLabs(labRuntime.completedLabs);
  }

  const labOptionsHtml = ['Basic', 'Intermediate', 'Advanced'].map((level) => {
    const options = LABS_BY_LEVEL.filter((item) => item.level === level).map((item) => {
      const doneMark = labRuntime.completedLabs.includes(item.id) ? ' [Done]' : '';
      return `<option value="${item.id}" ${item.id === lab.id ? 'selected' : ''}>Lab ${item.number}: ${item.title}${doneMark}</option>`;
    }).join('');
    return options ? `<optgroup label="${level} labs">${options}</optgroup>` : '';
  }).join('');

  const labIndex = LABS_BY_LEVEL.findIndex((l) => l.id === lab.id);

  container.innerHTML = `
    <div class="lab-toolbar">
      <div class="lab-picker-group">
        <label class="sr-only" for="lab-select">Choose Packet Tracer lab</label>
        <select id="lab-select" class="field-select lab-select" aria-label="Choose Packet Tracer lab scenario">
          ${labOptionsHtml}
        </select>
        <button type="button" class="key key--quiet" id="btn-lab-prev" ${labIndex === 0 ? 'disabled' : ''}>Prev lab</button>
        <button type="button" class="key key--quiet" id="btn-lab-next" ${labIndex >= LABS_BY_LEVEL.length - 1 ? 'disabled' : ''}>Next lab</button>
      </div>
      <div class="view-header__actions">
        <span class="num-mono lab-progress-count">${labRuntime.completedLabs.length}/${CCNA_LABS.length} labs completed</span>
        <button type="button" class="key key--quiet" id="btn-lab-solution">${labRuntime.showSolution ? 'Hide solution' : 'Show CLI solution'}</button>
        <button type="button" class="key key--danger" id="btn-lab-reset">Reset lab</button>
      </div>
    </div>

    <div class="lab-grid">
      <div class="lab-main-col">
        <div class="cut topo-panel">
          <div class="topo-panel__head">
            <div>
              <h2 class="section-block__title">Lab ${lab.number}: ${lab.title}</h2>
              <p class="view-header__desc">${lab.summary}</p>
            </div>
            <span class="status-text ${allDone ? 'status-text--pass' : 'status-text--warn'}">
              ${doneCount}/${objResults.length} tasks verified
            </span>
          </div>
          <div class="topo-canvas">
            ${renderTopologySvg(lab, labRuntime.devices, labRuntime.selectedDeviceId)}
          </div>
          <div class="topo-device-strip" role="group" aria-label="Switch active console device">
            ${lab.nodes
              .map(
                (n) => `
                  <button type="button" class="tier-btn ${n.id === labRuntime.selectedDeviceId ? 'is-active-dev' : ''}" data-select-device="${n.id}">
                    Console: ${n.label}
                  </button>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="graphite-cli cli-terminal">
          <div class="graphite-cli__head">
            <span>Console session: ${dev.hostname} (${dev.kind === 'pc' ? 'PC Command Prompt' : 'Cisco IOS CLI'})</span>
            <span class="num-mono">Click any device icon to switch console</span>
          </div>
          <div class="cli-output" id="lab-cli-output" aria-live="polite">${dev.output.map((l) => `<div class="cli-line">${escapeCli(l)}</div>`).join('')}</div>
          <form class="cli-input-row" id="lab-cli-form" autocomplete="off">
            <label class="cli-prompt" for="lab-cli-input">${escapeCli(getPrompt(dev))}</label>
            <input type="text" id="lab-cli-input" class="cli-input" spellcheck="false" autocomplete="off" placeholder="Type Cisco IOS command (e.g. enable, conf t, show ip int br, ?)" />
            <button type="submit" class="cli-send-btn">Run</button>
          </form>
        </div>

        ${
          labRuntime.showSolution
            ? `
              <div class="graphite-cli">
                <div class="graphite-cli__head">
                  <span>Reference Packet Tracer CLI walkthrough</span>
                  <span class="num-mono">Lab ${lab.number}</span>
                </div>
                <pre class="graphite-cli__body">${lab.solution.map(escapeCli).join('\n')}</pre>
              </div>
            `
            : ''
        }
      </div>

      <aside class="cut lab-checklist" aria-label="Lab grading objectives">
        <h3 class="quiz-rail__title">Live grading checklist</h3>
        <p class="quiz-rail__meta">${lab.domain} (${lab.level})</p>
        <ul class="obj-list">
          ${objResults
            .map(
              (o) => `
                <li class="obj-item ${o.done ? 'is-done' : ''}">
                  <span class="obj-mark num-mono">${o.done ? 'OK' : '--'}</span>
                  <span>${escapeCli(o.text)}</span>
                </li>
              `
            )
            .join('')}
        </ul>
        <div class="rail-legend">
          <span>Supports Cisco abbreviations (en, conf t, int g0/0, no sh, sh run)</span>
          <span>Use Up/Down arrows for command history</span>
          <span>Type ? anytime for mode-specific commands</span>
        </div>
      </aside>
    </div>
  `;

  const outEl = document.getElementById('lab-cli-output');
  if (outEl) outEl.scrollTop = outEl.scrollHeight;
  const inputEl = document.getElementById('lab-cli-input');
  inputEl?.focus();

  /* Bind lab select & prev/next */
  document.getElementById('lab-select')?.addEventListener('change', (e) => {
    loadLab(e.target.value);
    renderLabWorkspace(container);
  });
  document.getElementById('btn-lab-prev')?.addEventListener('click', () => {
    if (labIndex > 0) {
      loadLab(LABS_BY_LEVEL[labIndex - 1].id);
      renderLabWorkspace(container);
    }
  });
  document.getElementById('btn-lab-next')?.addEventListener('click', () => {
    if (labIndex < LABS_BY_LEVEL.length - 1) {
      loadLab(LABS_BY_LEVEL[labIndex + 1].id);
      renderLabWorkspace(container);
    }
  });

  /* Bind topology & console device switching */
  container.querySelectorAll('[data-select-device]').forEach((el) => {
    const activate = () => {
      labRuntime.selectedDeviceId = el.dataset.selectDevice;
      labRuntime.historyCursor = -1;
      renderLabWorkspace(container);
    };
    el.addEventListener('click', activate);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });

  document.getElementById('btn-lab-solution')?.addEventListener('click', () => {
    labRuntime.showSolution = !labRuntime.showSolution;
    renderLabWorkspace(container);
  });
  document.getElementById('btn-lab-reset')?.addEventListener('click', () => {
    loadLab(lab.id);
    renderLabWorkspace(container);
  });

  document.getElementById('lab-cli-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = inputEl?.value ?? '';
    executeCommand(lab, labRuntime.devices, labRuntime.selectedDeviceId, val);
    labRuntime.historyCursor = -1;
    renderLabWorkspace(container);
  });

  inputEl?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && dev.history.length > 0) {
      e.preventDefault();
      if (labRuntime.historyCursor === -1) labRuntime.historyCursor = dev.history.length - 1;
      else labRuntime.historyCursor = Math.max(0, labRuntime.historyCursor - 1);
      inputEl.value = dev.history[labRuntime.historyCursor];
    } else if (e.key === 'ArrowDown' && dev.history.length > 0) {
      e.preventDefault();
      if (labRuntime.historyCursor === -1) return;
      if (labRuntime.historyCursor < dev.history.length - 1) {
        labRuntime.historyCursor += 1;
        inputEl.value = dev.history[labRuntime.historyCursor];
      } else {
        labRuntime.historyCursor = -1;
        inputEl.value = '';
      }
    }
  });
}

function escapeCli(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
