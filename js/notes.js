// The small chalk workings scattered around the rocket. First line of each is its heading.
// "_" makes the next character a subscript. Add, remove or edit freely: they find their own empty space.
export const notes = [
  ['Rocket equation', 'Δv = v_e ln(m_0 / m_1)', 'v_e = I_s_p g_0', 'm_0 = m_1 + m_p'],
  ['Thrust', 'F = ṁ v_e + (p_e − p_a) A_e', 'T − mg − D = ma', 'T / mg > 1'],
  ['Newton', 'ΣF = ma', 'F_g = mg', 'f = μN'],
  ['Kinematics', 'v = dx/dt', 'a = dv/dt', 'x = x_0 + v_0t + ½at²', 'v² = v_0² + 2aΔx'],
  ['Energy', 'K = ½mv²', 'U = mgh', 'W = ∫F·dr', 'W = ΔK'],
  ['Drag', 'D = ½ρv²C_dA', 'q = ½ρv²', 'M = v / a', 'a = √(γRT)'],
  ['Orbit', 'v = √(GM / r)', 'v = √(2GM / r)', 'T = 2π√(a³ / GM)'],
  ['Gravitation', 'F = Gm_1m_2 / r²', 'G = 6.67×10⁻¹¹', 'g = 9.81 m/s²'],
  ['Statics', 'ΣF_x = 0', 'ΣF_y = 0', 'ΣM = 0'],
  ['Cable', 'y = 4·sag·x² / L²', 'H = wL² / 8·sag', 'T = √(H² + V²)'],
  ['Beam', 'σ = My / I', 'δ = 5wL⁴ / 384EI', 'I = bh³ / 12'],
  ['Buckling', 'P = π²EI / (KL)²', 'r = √(I / A)'],
  ['Tank wall', 'σ = pr / t', 'σ = pr / 2t'],
  ['Hooke', 'σ = Eε', 'ε = δ / L', 'τ = Gγ'],
  ['Torque', 'τ = r × F', 'τ = Iα', 'P = τω'],
  ['Flow', 'p + ½ρv² + ρgh = c', 'ṁ = ρAv', 'Re = ρvD / μ'],
  ['Gas', 'pV = nRT', 'ΔU = Q − W', 'η = 1 − T_c / T_h'],
  ['Heat', 'q = −k dT/dx', 'q = h(T_s − T_f)', 'q = εσT⁴'],
  ['Vibration', 'mẍ + cẋ + kx = 0', 'ω = √(k / m)', 'ζ = c / 2√(km)'],
  ['Projectile', 'x = v_0 cosθ t', 'y = v_0 sinθ t − ½gt²', 'R = v_0² sin2θ / g'],
  ['Control', 'e = r − y', 'u = K_pe + K_i∫e dt + K_dė'],
  ['Light', 'I = P / 4πr²', 'c = λf'],
  ['Momentum', 'p = mv', 'F = dp/dt', 'J = ∫F dt'],
  ['Gears', 'τ_2 = τ_1 N_2 / N_1', 'ω_2 = ω_1 N_1 / N_2'], ['Friction', 'f ≤ μN', 'tanθ = μ'], ['Spring', 'F = −kx', 'U = ½kx²'], ['Shaft', 'τ = Tr / J', 'J = πd⁴ / 32', 'θ = TL / GJ'],
  ['Circular', 'a = v² / r', 'v = ωr', 'F = mv² / r'], ['Fit', 'σ_v < σ_y / n', 'n = 1.5'], ['Circuit', 'V = IR', 'P = VI'], ['Motor', 'T = K_tI', 'V = IR + K_eω'], ['Column', 'λ = KL / r'], ['Mohr', 'R = √(σ_d² + τ²)'], ['Expansion', 'ΔL = αLΔT'], ['Wave', 'v = fλ', 'T = 1 / f'],
  ['Pad', '64 × 64 m'], ['ø 5 m', 'A = πr² = 19.6 m²'], ['60 / 5 = 12', 'slender'], ['h = ½at²'], ['p_a = 101.3 kPa'], ['γ = 1.4'], ['n = 9 engines'], ['t = 0'], ['ρ = 1.225 kg/m³'],
];
// Written on the bright parts of the clouds
export const cloudNotes = [
  ['Buoyancy', 'F = ρVg'], ['Lapse rate', 'dT/dz = −g / c_p', '≈ −9.8 K/km'], ['Hydrostatic', 'dp/dz = −ρg'], ['Droplet', '2r ≈ 20 μm'], ['Lift', 'L = ½ρv²SC_L'], ['Ideal gas', 'p = ρRT'], ['Scale height', 'H = RT / g', '≈ 8.4 km'],
  ['Terminal v', 'v = √(2mg / ρC_dA)'], ['Humidity', 'φ = p_v / p_s'], ['Density', 'ρ = p / RT'], ['cumulus'], ['updraft w > 0'], ['T = T_d'], ['∇·u = 0'], ['Dynamic q', 'q = ½ρv²'],
];
