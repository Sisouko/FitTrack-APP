<View style={styles.ringContainer}>
          <Svg width={SVG_SIZE} height={SVG_SIZE}>
            {/* Track ring */}
            <Circle
              cx={CENTER} cy={CENTER} r={RADIUS}
              stroke="#2A2A2A" strokeWidth={STROKE_WIDTH} fill="none"
            />
            {/* Progress ring */}
            <AnimatedCircle
              cx={CENTER} cy={CENTER} r={RADIUS}
              stroke={GOLD}
              strokeWidth={STROKE_WIDTH}
              fill="none"
              strokeDasharray={CIRCUMFERENCE}
              strokeLinecap="round"
              rotation="-90"
              origin={`${CENTER}, ${CENTER}`}
              animatedProps={animatedRingProps}
            />
          </Svg>

          
          <View style={styles.ringCenter}>
            <AnimatedNumber
              value={steps}
              style={styles.stepsNumber}
            />
            <Text style={styles.stepsLabel}>steps</Text>
            <Text style={styles.percentLabel}>{pct}% of goal</Text>
          </View>
        </View>

        {/* Sensor unavailable warning */}
        {isAvailable === false && (
          <View style={styles.warningCard}>
            <Text style={styles.warningText}>⚠️ Pedometer not available on this device</Text>
          </View>
        )}

        {/* Stats cards */}
        <View style={styles.statsRow}>
          <StatCard icon="🗺️" value={distanceKm} unit="km"  label="Distance" />
          <StatCard icon="🔥" value={calories}    unit="kcal" label="Calories" />
          <StatCard icon="🎯" value={dailyGoal.toLocaleString()} unit="goal" label="Daily goal" />
        </View>

        {/* Start session button */}
        <Animated.View style={[styles.startBtnWrapper, buttonAnimStyle]}>
          <TouchableOpacity style={styles.startBtn} onPress={handleStartSession} activeOpacity={0.85}>
            <Text style={styles.startBtnText}>▶  Start session</Text>
          </TouchableOpacity>
        </Animated.View>


function StatCard({ icon, value, unit, label }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statIcon}>{icon}</Text>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statUnit}>{unit}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BG },
  scroll:   { paddingBottom: 40 },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    marginBottom: 8,
  },
  greeting: { fontSize: 14, color: '#888', marginBottom: 2 },
  title:    { fontSize: 26, fontWeight: '800', color: '#FFFFFF' },

  // Ring
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
  },
  stepsNumber: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  stepsLabel: {
    fontSize: 14,
    color: '#888',
    marginTop: -2,
  },
  percentLabel: {
    fontSize: 12,
    color: GOLD,
    marginTop: 4,
    fontWeight: '600',
  },

  
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 14,
    alignItems: 'center',
    borderWidth: 0.5,
    borderColor: '#2E2E2E',
  },
  statIcon:  { fontSize: 20, marginBottom: 6 },
  statValue: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  statUnit:  { fontSize: 10, color: GOLD, fontWeight: '600', marginTop: 1 },
  statLabel: { fontSize: 10, color: '#666', marginTop: 3 },

  
  startBtnWrapper: { paddingHorizontal: 24 },
  startBtn: {
    backgroundColor: GOLD,
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  startBtnText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111111',
    letterSpacing: 0.5,
  },

  warningCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#2A1F0A',
    borderRadius: 12,
    padding: 12,
    borderWidth: 0.5,
    borderColor: '#5A4010',
  },
  warningText: { fontSize: 13, color: '#E8A020', textAlign: 'center' },

  permissionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  permissionIcon:  { fontSize: 56, marginBottom: 16 },
  permissionTitle: { fontSize: 22, fontWeight: '700', color: '#FFFFFF', marginBottom: 10, textAlign: 'center' },
  permissionText:  { fontSize: 15, color: '#888', textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  settingsBtn: {
    backgroundColor: GOLD,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 32,
  },
  settingsBtnText: { fontSize: 16, fontWeight: '700', color: '#111' },
});

export default App;