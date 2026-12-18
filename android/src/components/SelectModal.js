import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

export default function SelectField({
  label,
  value,
  options,
  placeholder = 'Select…',
  onSelect,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const handleSelect = onSelect || onChange;

  const normalized = (options || []).map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
  const q = search.trim().toLowerCase();
  const filtered = q
    ? normalized.filter((opt) => opt.label.toLowerCase().includes(q))
    : normalized;
  const selected = normalized.find((opt) => opt.value === value);

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View style={[styles.trigger, open && styles.triggerFocused]}>
        <TextInput
          value={open ? search : selected ? selected.label : ''}
          placeholder={selected ? selected.label : placeholder}
          placeholderTextColor={COLORS.textLight}
          onFocus={() => {
            setSearch('');
            setOpen(true);
          }}
          onChangeText={(txt) => {
            setSearch(txt);
            if (!open) setOpen(true);
          }}
          style={styles.input}
        />
        {(value || search) ? (
          <Pressable
            onPress={() => {
              setSearch('');
              if (value) handleSelect?.('');
            }}
            hitSlop={8}
            style={styles.clearBtn}
          >
            <Ionicons name="close" size={16} color={COLORS.textMuted} />
          </Pressable>
        ) : null}
        <View style={styles.divider} />
        <Pressable
          onPress={() => {
            if (open) {
              setOpen(false);
            } else {
              setSearch('');
              setOpen(true);
            }
          }}
          hitSlop={8}
          style={styles.chevronBtn}
        >
          <Ionicons
            name={open ? 'chevron-up' : 'chevron-down'}
            size={17}
            color={COLORS.brand900}
          />
        </Pressable>
      </View>

      {open ? (
        <View style={styles.dropdownList}>
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownHeaderText}>{placeholder}</Text>
          </View>
          <ScrollView
            style={styles.listScroll}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            {filtered.length === 0 ? (
              <Text style={styles.emptyText}>No matching options</Text>
            ) : (
              filtered.map((opt) => {
                const active = opt.value === value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => {
                      handleSelect?.(opt.value);
                      setSearch('');
                      setOpen(false);
                    }}
                    style={[styles.optionRow, active && styles.optionRowActive]}
                  >
                    <Text style={[styles.optionText, active && styles.optionTextActive]}>
                      {opt.label}
                    </Text>
                    {active ? (
                      <Ionicons name="checkmark-circle" size={18} color={COLORS.accent500} />
                    ) : null}
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { zIndex: 10 },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginTop: 12,
    marginBottom: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 4,
    minHeight: 44,
  },
  triggerFocused: {
    borderColor: COLORS.brand800,
  },
  input: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.text,
    paddingVertical: 10,
  },
  clearBtn: {
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  divider: {
    width: 1,
    height: 18,
    backgroundColor: COLORS.border,
    marginHorizontal: 2,
  },
  chevronBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  dropdownList: {
    marginTop: 4,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.brand200 || COLORS.border,
    borderRadius: 12,
    maxHeight: 210,
    overflow: 'hidden',
    ...COLORS.cardShadow,
  },
  dropdownHeader: {
    backgroundColor: COLORS.brand900,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dropdownHeaderText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  listScroll: {
    paddingVertical: 4,
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    paddingVertical: 14,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionRowActive: {
    backgroundColor: COLORS.brand50,
  },
  optionText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    paddingRight: 8,
  },
  optionTextActive: {
    color: COLORS.brand900,
    fontWeight: '700',
  },
});
