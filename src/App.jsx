import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  CheckCircle2,
  Circle,
  Calendar,
  ListTodo,
  Search,
  Filter,
  Target,
  ChevronDown,
  ChevronRight,
  Sun,
  Moon,
  Activity,
  BookOpen,
  Clock,
  Code2,
  Flame,
} from "lucide-react";

// --- Local Storage & Cookie Helpers ---
const STORAGE_KEY = "dsa_tracker_progress_v1";
const THEME_KEY = "dsa_tracker_theme";
const DARK_MODE_KEY = "dsa_tracker_darkmode";

const setCookie = (name, value, days = 365) => {
  const d = new Date();
  d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/`;
};

const getCookie = (name) => {
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  if (match) return decodeURIComponent(match[2]);
  return null;
};

// --- Material 3 Ripple & Pressable Component ---
const Pressable = ({
  as: Component = "button",
  children,
  className,
  onClick,
  ...props
}) => {
  const [ripples, setRipples] = useState([]);

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 1.5;
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    const newRipple = { x, y, size, key: Date.now() };

    setRipples((prev) => [...prev, newRipple]);
    if (onClick) onClick(e);
  };

  useEffect(() => {
    if (ripples.length > 0) {
      const timer = setTimeout(() => {
        setRipples((prev) => prev.slice(1));
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [ripples]);

  return (
    <Component
      className={`relative overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.2,0,0,1)] select-none ${className}`}
      onClick={handleClick}
      {...props}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.key}
          className="absolute bg-current opacity-[0.12] rounded-full animate-ripple pointer-events-none z-0"
          style={{
            width: r.size,
            height: r.size,
            top: r.y,
            left: r.x,
            transform: "scale(0)",
          }}
        />
      ))}
    </Component>
  );
};

// --- Comprehensive Material 3 Theme Configurations ---
const themesConfig = {
  violet: {
    color: "#8B5CF6",
    light: {
      appBg: "bg-[#FEF7FF]",
      surface: "bg-[#F3EDF7]",
      surfaceHigh: "bg-[#E8DEF8]",
      inputBg: "bg-[#FFFFFF]",
      outline: "border-[#CAC4D0]",
      outlineVariant: "border-[#CAC4D0]/50",
      textPrimary: "text-[#1D1B20]",
      textSecondary: "text-[#49454F]",
      primaryContainer: "bg-[#EADDFF]",
      onPrimaryContainer: "text-[#21005D]",
      primaryText: "text-[#6750A4]",
      primaryBg: "bg-[#8B5CF6]",
      primaryBgSoft: "bg-[#8B5CF6]/10",
      primaryBorder: "border-[#8B5CF6]",
      focusRing: "focus-within:border-[#8B5CF6]",
      selection: "selection:bg-[#8B5CF6]/30 selection:text-[#21005D]",
      activeBg: "bg-[#8B5CF6]",
      activeText: "text-white",
      shadowHover: "hover:shadow-[#8B5CF6]/20",
      cardIconBg: "bg-[#D0BCFF]",
      cardIconText: "text-[#381E72]",
      scrollThumb: "rgba(103, 80, 164, 0.3)",
      scrollHover: "rgba(103, 80, 164, 0.6)",
      hexBg: "#FEF7FF",
    },
    dark: {
      appBg: "bg-[#141218]",
      surface: "bg-[#211F26]",
      surfaceHigh: "bg-[#2B2930]",
      inputBg: "bg-[#1D1B20]",
      outline: "border-[#49454F]",
      outlineVariant: "border-[#49454F]/50",
      textPrimary: "text-[#E6E0E9]",
      textSecondary: "text-[#CAC4D0]",
      primaryContainer: "bg-[#4F378B]",
      onPrimaryContainer: "text-[#EADDFF]",
      primaryText: "text-[#D0BCFF]",
      primaryBg: "bg-[#A78BFA]",
      primaryBgSoft: "bg-[#A78BFA]/15",
      primaryBorder: "border-[#A78BFA]",
      focusRing: "focus-within:border-[#A78BFA]",
      selection: "selection:bg-[#A78BFA]/30 selection:text-[#EADDFF]",
      activeBg: "bg-[#A78BFA]",
      activeText: "text-[#21005D]",
      shadowHover: "hover:shadow-[#A78BFA]/20",
      cardIconBg: "bg-[#381E72]",
      cardIconText: "text-[#D0BCFF]",
      scrollThumb: "rgba(208, 188, 255, 0.25)",
      scrollHover: "rgba(208, 188, 255, 0.6)",
      hexBg: "#141218",
    },
  },
  blue: {
    color: "#3B82F6",
    light: {
      appBg: "bg-[#F6F9FE]",
      surface: "bg-[#EAF1FB]",
      surfaceHigh: "bg-[#D3E3FD]",
      inputBg: "bg-[#FFFFFF]",
      outline: "border-[#C4D6F0]",
      outlineVariant: "border-[#C4D6F0]/50",
      textPrimary: "text-[#0F172A]",
      textSecondary: "text-[#445E87]",
      primaryContainer: "bg-[#D3E3FD]",
      onPrimaryContainer: "text-[#041E49]",
      primaryText: "text-[#0B57D0]",
      primaryBg: "bg-[#3B82F6]",
      primaryBgSoft: "bg-[#3B82F6]/10",
      primaryBorder: "border-[#3B82F6]",
      focusRing: "focus-within:border-[#3B82F6]",
      selection: "selection:bg-[#3B82F6]/30 selection:text-[#041E49]",
      activeBg: "bg-[#3B82F6]",
      activeText: "text-white",
      shadowHover: "hover:shadow-[#3B82F6]/20",
      cardIconBg: "bg-[#A8C7FA]",
      cardIconText: "text-[#062E6F]",
      scrollThumb: "rgba(11, 87, 208, 0.3)",
      scrollHover: "rgba(11, 87, 208, 0.6)",
      hexBg: "#F6F9FE",
    },
    dark: {
      appBg: "bg-[#0F141C]",
      surface: "bg-[#1A2332]",
      surfaceHigh: "bg-[#243146]",
      inputBg: "bg-[#131A26]",
      outline: "border-[#2D3E59]",
      outlineVariant: "border-[#2D3E59]/50",
      textPrimary: "text-[#F1F5F9]",
      textSecondary: "text-[#8EA8CD]",
      primaryContainer: "bg-[#004A77]",
      onPrimaryContainer: "text-[#C2E7FF]",
      primaryText: "text-[#A8C7FA]",
      primaryBg: "bg-[#60A5FA]",
      primaryBgSoft: "bg-[#60A5FA]/15",
      primaryBorder: "border-[#60A5FA]",
      focusRing: "focus-within:border-[#60A5FA]",
      selection: "selection:bg-[#60A5FA]/30 selection:text-[#C2E7FF]",
      activeBg: "bg-[#60A5FA]",
      activeText: "text-[#041E49]",
      shadowHover: "hover:shadow-[#60A5FA]/20",
      cardIconBg: "bg-[#003355]",
      cardIconText: "text-[#A8C7FA]",
      scrollThumb: "rgba(168, 199, 250, 0.25)",
      scrollHover: "rgba(168, 199, 250, 0.6)",
      hexBg: "#0F141C",
    },
  },
  emerald: {
    color: "#10B981",
    light: {
      appBg: "bg-[#F4FBF6]",
      surface: "bg-[#E6F6EB]",
      surfaceHigh: "bg-[#C4EED0]",
      inputBg: "bg-[#FFFFFF]",
      outline: "border-[#BBE3C8]",
      outlineVariant: "border-[#BBE3C8]/50",
      textPrimary: "text-[#064E3B]",
      textSecondary: "text-[#3E654C]",
      primaryContainer: "bg-[#C4EED0]",
      onPrimaryContainer: "text-[#00210B]",
      primaryText: "text-[#146C2E]",
      primaryBg: "bg-[#10B981]",
      primaryBgSoft: "bg-[#10B981]/10",
      primaryBorder: "border-[#10B981]",
      focusRing: "focus-within:border-[#10B981]",
      selection: "selection:bg-[#10B981]/30 selection:text-[#00210B]",
      activeBg: "bg-[#10B981]",
      activeText: "text-white",
      shadowHover: "hover:shadow-[#10B981]/20",
      cardIconBg: "bg-[#81C995]",
      cardIconText: "text-[#003820]",
      scrollThumb: "rgba(20, 108, 46, 0.3)",
      scrollHover: "rgba(20, 108, 46, 0.6)",
      hexBg: "#F4FBF6",
    },
    dark: {
      appBg: "bg-[#0C1510]",
      surface: "bg-[#15271D]",
      surfaceHigh: "bg-[#1E392B]",
      inputBg: "bg-[#101F16]",
      outline: "border-[#294B39]",
      outlineVariant: "border-[#294B39]/50",
      textPrimary: "text-[#ECFDF5]",
      textSecondary: "text-[#84B698]",
      primaryContainer: "bg-[#005221]",
      onPrimaryContainer: "text-[#C4EED0]",
      primaryText: "text-[#6DD58C]",
      primaryBg: "bg-[#34D399]",
      primaryBgSoft: "bg-[#34D399]/15",
      primaryBorder: "border-[#34D399]",
      focusRing: "focus-within:border-[#34D399]",
      selection: "selection:bg-[#34D399]/30 selection:text-[#C4EED0]",
      activeBg: "bg-[#34D399]",
      activeText: "text-[#00210B]",
      shadowHover: "hover:shadow-[#34D399]/20",
      cardIconBg: "bg-[#003820]",
      cardIconText: "text-[#81C995]",
      scrollThumb: "rgba(109, 213, 140, 0.25)",
      scrollHover: "rgba(109, 213, 140, 0.6)",
      hexBg: "#0C1510",
    },
  },
  rose: {
    color: "#F43F5E",
    light: {
      appBg: "bg-[#FFF8F8]",
      surface: "bg-[#FFEDEF]",
      surfaceHigh: "bg-[#FFD9E2]",
      inputBg: "bg-[#FFFFFF]",
      outline: "border-[#F4C8CE]",
      outlineVariant: "border-[#F4C8CE]/50",
      textPrimary: "text-[#4C0519]",
      textSecondary: "text-[#7D3F4A]",
      primaryContainer: "bg-[#FFD9E2]",
      onPrimaryContainer: "text-[#3E001D]",
      primaryText: "text-[#B3261E]",
      primaryBg: "bg-[#F43F5E]",
      primaryBgSoft: "bg-[#F43F5E]/10",
      primaryBorder: "border-[#F43F5E]",
      focusRing: "focus-within:border-[#F43F5E]",
      selection: "selection:bg-[#F43F5E]/30 selection:text-[#3E001D]",
      activeBg: "bg-[#F43F5E]",
      activeText: "text-white",
      shadowHover: "hover:shadow-[#F43F5E]/20",
      cardIconBg: "bg-[#FFB4AB]",
      cardIconText: "text-[#680016]",
      scrollThumb: "rgba(179, 38, 30, 0.3)",
      scrollHover: "rgba(179, 38, 30, 0.6)",
      hexBg: "#FFF8F8",
    },
    dark: {
      appBg: "bg-[#1C1113]",
      surface: "bg-[#2D181C]",
      surfaceHigh: "bg-[#432128]",
      inputBg: "bg-[#241316]",
      outline: "border-[#5A2D36]",
      outlineVariant: "border-[#5A2D36]/50",
      textPrimary: "text-[#FFE4E6]",
      textSecondary: "text-[#C98B96]",
      primaryContainer: "bg-[#8C1D18]",
      onPrimaryContainer: "text-[#FFDAD6]",
      primaryText: "text-[#FFB4AB]",
      primaryBg: "bg-[#FB7185]",
      primaryBgSoft: "bg-[#FB7185]/15",
      primaryBorder: "border-[#FB7185]",
      focusRing: "focus-within:border-[#FB7185]",
      selection: "selection:bg-[#FB7185]/30 selection:text-[#FFDAD6]",
      activeBg: "bg-[#FB7185]",
      activeText: "text-[#3E001D]",
      shadowHover: "hover:shadow-[#FB7185]/20",
      cardIconBg: "bg-[#41000B]",
      cardIconText: "text-[#FFB4AB]",
      scrollThumb: "rgba(255, 180, 171, 0.25)",
      scrollHover: "rgba(255, 180, 171, 0.6)",
      hexBg: "#1C1113",
    },
  },
};

// --- Data: Subset of DSA Questions from the Sheet ---
const dsaQuestions = [
  // Arrays
  { id: "arr1", topic: "Array", problem: "Reverse the array" },
  {
    id: "arr2",
    topic: "Array",
    problem: "Find the maximum and minimum element in an array",
  },
  {
    id: "arr3",
    topic: "Array",
    problem: 'Find the "Kth" max and min element of an array',
  },
  {
    id: "arr4",
    topic: "Array",
    problem:
      "Given an array which consists of only 0, 1 and 2. Sort the array without using any sorting algo",
  },
  {
    id: "arr5",
    topic: "Array",
    problem: "Move all the negative elements to one side of the array",
  },
  {
    id: "arr6",
    topic: "Array",
    problem: "Find the Union and Intersection of the two sorted arrays.",
  },
  {
    id: "arr7",
    topic: "Array",
    problem: "Write a program to cyclically rotate an array by one.",
  },
  {
    id: "arr8",
    topic: "Array",
    problem: "find Largest sum contiguous Subarray [V. IMP]",
  },
  {
    id: "arr9",
    topic: "Array",
    problem: "Minimise the maximum difference between heights [V.IMP]",
  },
  {
    id: "arr10",
    topic: "Array",
    problem: "Minimum no. of Jumps to reach end of an array",
  },
  {
    id: "arr11",
    topic: "Array",
    problem: "find duplicate in an array of N+1 Integers",
  },
  {
    id: "arr12",
    topic: "Array",
    problem: "Merge 2 sorted arrays without using Extra space.",
  },
  { id: "arr13", topic: "Array", problem: "Kadane's Algo [V.V.VVV IMP]" },
  { id: "arr14", topic: "Array", problem: "Merge Intervals" },
  { id: "arr15", topic: "Array", problem: "Next Permutation" },
  { id: "arr16", topic: "Array", problem: "Count Inversion" },
  { id: "arr17", topic: "Array", problem: "Best time to buy and Sell stock" },
  {
    id: "arr18",
    topic: "Array",
    problem:
      "find all pairs on integer array whose sum is equal to given number",
  },
  {
    id: "arr19",
    topic: "Array",
    problem: "find common elements In 3 sorted arrays",
  },
  {
    id: "arr20",
    topic: "Array",
    problem:
      "Rearrange the array in alternating positive and negative items with O(1) extra space",
  },
  {
    id: "arr21",
    topic: "Array",
    problem: "Find if there is any subarray with sum equal to 0",
  },
  { id: "arr22", topic: "Array", problem: "Find factorial of a large number" },
  { id: "arr23", topic: "Array", problem: "find maximum product subarray" },
  {
    id: "arr24",
    topic: "Array",
    problem: "Find longest coinsecutive subsequence",
  },
  {
    id: "arr25",
    topic: "Array",
    problem:
      'Given an array of size n and a number k, fin all elements that appear more than "n/k" times.',
  },
  {
    id: "arr26",
    topic: "Array",
    problem: "Maximum profit by buying and selling a share atmost twice",
  },
  {
    id: "arr27",
    topic: "Array",
    problem: "Find whether an array is a subset of another array",
  },
  {
    id: "arr28",
    topic: "Array",
    problem: "Find the triplet that sum to a given value",
  },
  { id: "arr29", topic: "Array", problem: "Trapping Rain water problem" },
  { id: "arr30", topic: "Array", problem: "Chocolate Distribution problem" },
  {
    id: "arr31",
    topic: "Array",
    problem: "Smallest Subarray with sum greater than a given value",
  },
  {
    id: "arr32",
    topic: "Array",
    problem: "Three way partitioning of an array around a given value",
  },
  {
    id: "arr33",
    topic: "Array",
    problem: "Minimum swaps required bring elements less equal K together",
  },
  {
    id: "arr34",
    topic: "Array",
    problem: "Minimum no. of operations required to make an array palindrome",
  },
  {
    id: "arr35",
    topic: "Array",
    problem: "Median of 2 sorted arrays of equal size",
  },
  {
    id: "arr36",
    topic: "Array",
    problem: "Median of 2 sorted arrays of different size",
  },

  // Matrix
  { id: "mat1", topic: "Matrix", problem: "Spiral traversal on a Matrix" },
  { id: "mat2", topic: "Matrix", problem: "Search an element in a matrix" },
  {
    id: "mat3",
    topic: "Matrix",
    problem: "Find median in a row wise sorted matrix",
  },
  { id: "mat4", topic: "Matrix", problem: "Find row with maximum no. of 1's" },
  {
    id: "mat5",
    topic: "Matrix",
    problem:
      "Print elements in sorted order using row-column wise sorted matrix",
  },
  { id: "mat6", topic: "Matrix", problem: "Maximum size rectangle" },
  { id: "mat7", topic: "Matrix", problem: "Find a specific pair in matrix" },
  { id: "mat8", topic: "Matrix", problem: "Rotate matrix by 90 degrees" },
  {
    id: "mat9",
    topic: "Matrix",
    problem: "Kth smallest element in a row-column wise sorted matrix",
  },
  {
    id: "mat10",
    topic: "Matrix",
    problem: "Common elements in all rows of a given matrix",
  },

  // String
  { id: "str1", topic: "String", problem: "Reverse a String" },
  {
    id: "str2",
    topic: "String",
    problem: "Check whether a String is Palindrome or not",
  },
  {
    id: "str3",
    topic: "String",
    problem: "Find Duplicate characters in a string",
  },
  {
    id: "str4",
    topic: "String",
    problem: "Why strings are immutable in Java?",
  },
  {
    id: "str5",
    topic: "String",
    problem:
      "Write a Code to check whether one string is a rotation of another",
  },
  {
    id: "str6",
    topic: "String",
    problem:
      "Write a Program to check whether a string is a valid shuffle of two strings or not",
  },
  { id: "str7", topic: "String", problem: "Count and Say problem" },
  {
    id: "str8",
    topic: "String",
    problem:
      "Write a program to find the longest Palindrome in a string. [Longest palindromic Substring]",
  },
  {
    id: "str9",
    topic: "String",
    problem: "Find Longest Recurring Subsequence in String",
  },
  {
    id: "str10",
    topic: "String",
    problem: "Print all Subsequences of a string.",
  },
  {
    id: "str11",
    topic: "String",
    problem: "Print all the permutations of the given string",
  },
  {
    id: "str12",
    topic: "String",
    problem:
      "Split the Binary string into two substring with equal 0's and 1's",
  },
  { id: "str13", topic: "String", problem: "Word Wrap Problem [VERY IMP]." },
  { id: "str14", topic: "String", problem: "EDIT Distance [Very Imp]" },
  {
    id: "str15",
    topic: "String",
    problem:
      "Find next greater number with same set of digits. [Very Very IMP]",
  },
  {
    id: "str16",
    topic: "String",
    problem: "Balanced Parenthesis problem.[Imp]",
  },
  { id: "str17", topic: "String", problem: "Word break Problem Very Imp]" },
  { id: "str18", topic: "String", problem: "Rabin Karp Algo" },
  { id: "str19", topic: "String", problem: "KMP Algo" },
  {
    id: "str20",
    topic: "String",
    problem:
      "Convert a Sentence into its equivalent mobile numeric keypad sequence.",
  },
  {
    id: "str21",
    topic: "String",
    problem:
      "Minimum number of bracket reversals needed to make an expression balanced.",
  },
  {
    id: "str22",
    topic: "String",
    problem: "Count All Palindromic Subsequence in a given String.",
  },
  {
    id: "str23",
    topic: "String",
    problem: "Count of number of given string in 2D character array",
  },
  {
    id: "str24",
    topic: "String",
    problem: "Search a Word in a 2D Grid of characters.",
  },
  {
    id: "str25",
    topic: "String",
    problem: "Boyer Moore Algorithm for Pattern Searching.",
  },
  {
    id: "str26",
    topic: "String",
    problem: "Converting Roman Numerals to Decimal",
  },
  { id: "str27", topic: "String", problem: "Longest Common Prefix" },
  {
    id: "str28",
    topic: "String",
    problem: "Number of flips to make binary string alternate",
  },
  {
    id: "str29",
    topic: "String",
    problem: "Find the first repeated word in string.",
  },
  {
    id: "str30",
    topic: "String",
    problem: "Minimum number of swaps for bracket balancing.",
  },
  {
    id: "str31",
    topic: "String",
    problem: "Find the longest common subsequence between two strings.",
  },
  {
    id: "str32",
    topic: "String",
    problem:
      "Program to generate all possible valid IP addresses from given string.",
  },
  {
    id: "str33",
    topic: "String",
    problem:
      "Write a program tofind the smallest window that contains all characters of string itself.",
  },
  {
    id: "str34",
    topic: "String",
    problem:
      "Rearrange characters in a string such that no two adjacent are same",
  },
  {
    id: "str35",
    topic: "String",
    problem:
      "Minimum characters to be added at front to make string palindrome",
  },
  {
    id: "str36",
    topic: "String",
    problem: "Given a sequence of words, print all anagrams together",
  },
  {
    id: "str37",
    topic: "String",
    problem:
      "Find the smallest window in a string containing all characters of another string",
  },
  {
    id: "str38",
    topic: "String",
    problem: "Recursively remove all adjacent duplicates",
  },
  {
    id: "str39",
    topic: "String",
    problem: "String matching where one string contains wildcard characters",
  },
  {
    id: "str40",
    topic: "String",
    problem:
      "Function to find Number of customers who could not get a computer",
  },
  {
    id: "str41",
    topic: "String",
    problem:
      "Transform One String to Another using Minimum Number of Given Operation",
  },
  {
    id: "str42",
    topic: "String",
    problem: "Check if two given strings are isomorphic to each other",
  },
  {
    id: "str43",
    topic: "String",
    problem:
      "Recursively print all sentences that can be formed from list of word lists",
  },

  // Searching & Sorting
  {
    id: "ss1",
    topic: "Searching & Sorting",
    problem: "Find first and last positions of an element in a sorted array",
  },
  {
    id: "ss2",
    topic: "Searching & Sorting",
    problem: "Find a Fixed Point (Value equal to index) in a given array",
  },
  {
    id: "ss3",
    topic: "Searching & Sorting",
    problem: "Search in a rotated sorted array",
  },
  {
    id: "ss4",
    topic: "Searching & Sorting",
    problem: "Square root of an integer",
  },
  {
    id: "ss5",
    topic: "Searching & Sorting",
    problem:
      "Maximum and minimum of an array using minimum number of comparisons",
  },
  {
    id: "ss6",
    topic: "Searching & Sorting",
    problem: "Optimum location of point to minimize total distance",
  },
  {
    id: "ss7",
    topic: "Searching & Sorting",
    problem: "Find the repeating and the missing",
  },
  { id: "ss8", topic: "Searching & Sorting", problem: "find majority element" },
  {
    id: "ss9",
    topic: "Searching & Sorting",
    problem: "Searching in an array where adjacent differ by at most k",
  },
  {
    id: "ss10",
    topic: "Searching & Sorting",
    problem: "find a pair with a given difference",
  },
  {
    id: "ss11",
    topic: "Searching & Sorting",
    problem: "find four elements that sum to a given value",
  },
  {
    id: "ss12",
    topic: "Searching & Sorting",
    problem: "maximum sum such that no 2 elements are adjacent",
  },
  {
    id: "ss13",
    topic: "Searching & Sorting",
    problem: "Count triplet with sum smaller than a given value",
  },
  {
    id: "ss14",
    topic: "Searching & Sorting",
    problem: "merge 2 sorted arrays",
  },
  {
    id: "ss15",
    topic: "Searching & Sorting",
    problem: "print all subarrays with 0 sum",
  },
  { id: "ss16", topic: "Searching & Sorting", problem: "Product array Puzzle" },
  {
    id: "ss17",
    topic: "Searching & Sorting",
    problem: "Sort array according to count of set bits",
  },
  {
    id: "ss18",
    topic: "Searching & Sorting",
    problem: "minimum no. of swaps required to sort the array",
  },
  { id: "ss19", topic: "Searching & Sorting", problem: "Bishu and Soldiers" },
  { id: "ss20", topic: "Searching & Sorting", problem: "Rasta and Kheshtak" },
  {
    id: "ss21",
    topic: "Searching & Sorting",
    problem: "Kth smallest number again",
  },
  {
    id: "ss22",
    topic: "Searching & Sorting",
    problem: "Find pivot element in a sorted array",
  },
  {
    id: "ss23",
    topic: "Searching & Sorting",
    problem: "K-th Element of Two Sorted Arrays",
  },
  { id: "ss24", topic: "Searching & Sorting", problem: "Aggressive cows" },
  {
    id: "ss25",
    topic: "Searching & Sorting",
    problem: "Book Allocation Problem",
  },
  { id: "ss26", topic: "Searching & Sorting", problem: "EKOSPOJ:" },
  { id: "ss27", topic: "Searching & Sorting", problem: "Job Scheduling Algo" },
  { id: "ss28", topic: "Searching & Sorting", problem: "Missing Number in AP" },
  {
    id: "ss29",
    topic: "Searching & Sorting",
    problem: "Smallest number with atleastn trailing zeroes infactorial",
  },
  {
    id: "ss30",
    topic: "Searching & Sorting",
    problem: "Painters Partition Problem:",
  },
  { id: "ss31", topic: "Searching & Sorting", problem: "ROTI-Prata SPOJ" },
  { id: "ss32", topic: "Searching & Sorting", problem: "Double Helix SPOJ" },
  { id: "ss33", topic: "Searching & Sorting", problem: "Subset Sums" },
  {
    id: "ss34",
    topic: "Searching & Sorting",
    problem: "Find the inversion count",
  },
  {
    id: "ss35",
    topic: "Searching & Sorting",
    problem: "Implement Merge-sort in-place",
  },
  {
    id: "ss36",
    topic: "Searching & Sorting",
    problem: "Partitioning and Sorting Arrays with Many Repeated Entries",
  },

  // Linked List
  {
    id: "ll1",
    topic: "LinkedList",
    problem:
      "Write a Program to reverse the Linked List. (Both Iterative and recursive)",
  },
  {
    id: "ll2",
    topic: "LinkedList",
    problem: "Reverse a Linked List in group of Given Size. [Very Imp]",
  },
  {
    id: "ll3",
    topic: "LinkedList",
    problem: "Write a program to Detect loop in a linked list.",
  },
  {
    id: "ll4",
    topic: "LinkedList",
    problem: "Write a program to Delete loop in a linked list.",
  },
  {
    id: "ll5",
    topic: "LinkedList",
    problem: "Find the starting point of the loop.",
  },
  {
    id: "ll6",
    topic: "LinkedList",
    problem: "Remove Duplicates in a sorted Linked List.",
  },
  {
    id: "ll7",
    topic: "LinkedList",
    problem: "Remove Duplicates in a Un-sorted Linked List.",
  },
  {
    id: "ll8",
    topic: "LinkedList",
    problem:
      "Write a Program to Move the last element to Front in a Linked List.",
  },
  {
    id: "ll9",
    topic: "LinkedList",
    problem: 'Add "1" to a number represented as a Linked List.',
  },
  {
    id: "ll10",
    topic: "LinkedList",
    problem: "Add two numbers represented by linked lists.",
  },
  {
    id: "ll11",
    topic: "LinkedList",
    problem: "Intersection of two Sorted Linked List.",
  },
  {
    id: "ll12",
    topic: "LinkedList",
    problem: "Intersection Point of two Linked Lists.",
  },
  {
    id: "ll13",
    topic: "LinkedList",
    problem: "Merge Sort For Linked lists. [Very Important]",
  },
  {
    id: "ll14",
    topic: "LinkedList",
    problem: "Quicksort for Linked Lists. [Very Important]",
  },
  {
    id: "ll15",
    topic: "LinkedList",
    problem: "Find the middle Element of a linked list.",
  },
  {
    id: "ll16",
    topic: "LinkedList",
    problem: "Check if a linked list is a circular linked list.",
  },
  {
    id: "ll17",
    topic: "LinkedList",
    problem: "Split a Circular linked list into two halves.",
  },
  {
    id: "ll18",
    topic: "LinkedList",
    problem:
      "Write a Program to check whether the Singly Linked list is a palindrome or not.",
  },
  {
    id: "ll19",
    topic: "LinkedList",
    problem: "Deletion from a Circular Linked List.",
  },
  { id: "ll20", topic: "LinkedList", problem: "Reverse a Doubly Linked list." },
  {
    id: "ll21",
    topic: "LinkedList",
    problem: "Find pairs with a given sum in a DLL.",
  },
  {
    id: "ll22",
    topic: "LinkedList",
    problem:
      'Count triplets in a sorted DLL whose sum is equal to given value "X".',
  },
  {
    id: "ll23",
    topic: "LinkedList",
    problem: 'Sort a "k"sorted Doubly Linked list. [Very IMP]',
  },
  {
    id: "ll24",
    topic: "LinkedList",
    problem: "Rotate DoublyLinked list by N nodes.",
  },
  {
    id: "ll25",
    topic: "LinkedList",
    problem: "Rotate a Doubly Linked list in group of Given Size. [Very IMP]",
  },
  {
    id: "ll26",
    topic: "LinkedList",
    problem: "Can we reverse a linked list in less than O(n)?",
  },
  {
    id: "ll27",
    topic: "LinkedList",
    problem:
      "Why Quicksort is preferred for. Arrays and Merge Sort for LinkedLists ?",
  },
  { id: "ll28", topic: "LinkedList", problem: "Flatten a Linked List" },
  { id: "ll29", topic: "LinkedList", problem: "Sort a LL of O's, 1's and 2's" },
  {
    id: "ll30",
    topic: "LinkedList",
    problem: "Clone a linked list with next and random pointer",
  },
  { id: "ll31", topic: "LinkedList", problem: "Merge K sorted Linked list" },
  {
    id: "ll32",
    topic: "LinkedList",
    problem: "Multiply 2 no. represented by LL",
  },
  {
    id: "ll33",
    topic: "LinkedList",
    problem: "Delete nodes which have a greater value on right side",
  },
  {
    id: "ll34",
    topic: "LinkedList",
    problem: "Segregate even and odd nodes in a Linked List",
  },
  {
    id: "ll35",
    topic: "LinkedList",
    problem: "Program for n'th node from the end of a Linked List",
  },
  {
    id: "ll36",
    topic: "LinkedList",
    problem:
      "Find the first non-repeating character from a stream of characters",
  },

  // Binary Trees
  { id: "bt1", topic: "Binary Trees", problem: "Level order traversal" },
  {
    id: "bt2",
    topic: "Binary Trees",
    problem: "Reverse Level Order traversal",
  },
  { id: "bt3", topic: "Binary Trees", problem: "Height of a tree" },
  { id: "bt4", topic: "Binary Trees", problem: "Diameter of a tree" },
  { id: "bt5", topic: "Binary Trees", problem: "Mirror of a tree" },
  {
    id: "bt6",
    topic: "Binary Trees",
    problem: "Inorder Traversal of a tree both using recursion and Iteration",
  },
  {
    id: "bt7",
    topic: "Binary Trees",
    problem: "Preorder Traversal of a tree both using recursion and Iteration",
  },
  {
    id: "bt8",
    topic: "Binary Trees",
    problem: "Postorder Traversal of a tree both using recursion and Iteration",
  },
  { id: "bt9", topic: "Binary Trees", problem: "Left View of a tree" },
  { id: "bt10", topic: "Binary Trees", problem: "Right View of Tree" },
  { id: "bt11", topic: "Binary Trees", problem: "Top View of a tree" },
  { id: "bt12", topic: "Binary Trees", problem: "Bottom View of a tree" },
  {
    id: "bt13",
    topic: "Binary Trees",
    problem: "Zig-Zag traversal of a binary tree",
  },
  {
    id: "bt14",
    topic: "Binary Trees",
    problem: "Check if a tree is balanced or not",
  },
  {
    id: "bt15",
    topic: "Binary Trees",
    problem: "Diagnol Traversal of a Binary tree",
  },
  {
    id: "bt16",
    topic: "Binary Trees",
    problem: "Boundary traversal of a Binary tree",
  },
  {
    id: "bt17",
    topic: "Binary Trees",
    problem: "Construct Binary Tree from String with Bracket Representation",
  },
  {
    id: "bt18",
    topic: "Binary Trees",
    problem: "Convert Binary tree into Doubly Linked List",
  },
  {
    id: "bt19",
    topic: "Binary Trees",
    problem: "Convert Binary tree into Sum tree",
  },
  {
    id: "bt20",
    topic: "Binary Trees",
    problem: "Construct Binary tree from Inorder and preorder traversal",
  },
  {
    id: "bt21",
    topic: "Binary Trees",
    problem: "Find minimum swaps required to convert a Binary tree into BST",
  },
  {
    id: "bt22",
    topic: "Binary Trees",
    problem: "Check if Binary tree is Sum tree or not",
  },
  {
    id: "bt23",
    topic: "Binary Trees",
    problem: "Check if all leaf nodes are at same level or not",
  },
  {
    id: "bt24",
    topic: "Binary Trees",
    problem:
      "Check if a Binary Tree contains duplicate subtrees of size 2 or more [IMP]",
  },
  {
    id: "bt25",
    topic: "Binary Trees",
    problem: "Check if 2 trees are mirror or not",
  },
  {
    id: "bt26",
    topic: "Binary Trees",
    problem: "Sum of Nodes on the Longest path from root to leaf node",
  },
  {
    id: "bt27",
    topic: "Binary Trees",
    problem: "Check if given graph is tree or not. [IMP]",
  },
  {
    id: "bt28",
    topic: "Binary Trees",
    problem: "Find Largest subtree sum in a tree",
  },
  {
    id: "bt29",
    topic: "Binary Trees",
    problem:
      "Maximum Sum of nodes in Binary tree such that no two are adjacent",
  },
  {
    id: "bt30",
    topic: "Binary Trees",
    problem: 'Print all "K" Sum paths in a Binary tree',
  },
  { id: "bt31", topic: "Binary Trees", problem: "Find LCA in a Binary tree" },
  {
    id: "bt32",
    topic: "Binary Trees",
    problem: "Find distance between 2 nodes in a Binary tree",
  },
  {
    id: "bt33",
    topic: "Binary Trees",
    problem: "Kth Ancestor of node in a Binary tree",
  },
  {
    id: "bt34",
    topic: "Binary Trees",
    problem: "Find all Duplicate subtrees in a Binary tree [IMP]",
  },
  { id: "bt35", topic: "Binary Trees", problem: "Tree Isomorphism Problem" },

  // Binary Search Trees
  {
    id: "bst1",
    topic: "Binary Search Trees",
    problem: "Find a value in a BST",
  },
  {
    id: "bst2",
    topic: "Binary Search Trees",
    problem: "Deletion of a node in a BST",
  },
  {
    id: "bst3",
    topic: "Binary Search Trees",
    problem: "Find min and max value in a BST",
  },
  {
    id: "bst4",
    topic: "Binary Search Trees",
    problem: "Find inorder successor and inorder predecessor in a BST",
  },
  {
    id: "bst5",
    topic: "Binary Search Trees",
    problem: "Check if a tree is a BST or not",
  },
  {
    id: "bst6",
    topic: "Binary Search Trees",
    problem: "Populate Inorder successor of all nodes",
  },
  {
    id: "bst7",
    topic: "Binary Search Trees",
    problem: "Find LCA of 2 nodes in a BST",
  },
  {
    id: "bst8",
    topic: "Binary Search Trees",
    problem: "Construct BST from preorder traversal",
  },
  {
    id: "bst9",
    topic: "Binary Search Trees",
    problem: "Convert Binary tree into BST",
  },
  {
    id: "bst10",
    topic: "Binary Search Trees",
    problem: "Convert a normal BST into a Balanced BST",
  },
  {
    id: "bst11",
    topic: "Binary Search Trees",
    problem: "Merge two BST [V.V.V>IMP]",
  },
  {
    id: "bst12",
    topic: "Binary Search Trees",
    problem: "Find Kth largest element in a BST",
  },
  {
    id: "bst13",
    topic: "Binary Search Trees",
    problem: "Find Kth smallest element in a BST",
  },
  {
    id: "bst14",
    topic: "Binary Search Trees",
    problem: 'Count pairs from 2 BST whose sum is equal to given value "X"',
  },
  {
    id: "bst15",
    topic: "Binary Search Trees",
    problem: "Find the median of BST in O(n) time and O(1) space",
  },
  {
    id: "bst16",
    topic: "Binary Search Trees",
    problem: "Count BST ndoes that lie in a given range",
  },
  {
    id: "bst17",
    topic: "Binary Search Trees",
    problem:
      "Replace every element with the least greater element on its right",
  },
  {
    id: "bst18",
    topic: "Binary Search Trees",
    problem: 'Given "n" appointments, find the conflicting appointments',
  },
  {
    id: "bst19",
    topic: "Binary Search Trees",
    problem: "Check preorder is valid or not",
  },
  {
    id: "bst20",
    topic: "Binary Search Trees",
    problem: "Check whether BST contains Dead end",
  },
  {
    id: "bst21",
    topic: "Binary Search Trees",
    problem: "Largest BST in a Binary Tree [V.V.V.V.V IMP]",
  },
  {
    id: "bst22",
    topic: "Binary Search Trees",
    problem: "Flatten BST to sorted list",
  },

  // Greedy
  { id: "gr1", topic: "Greedy", problem: "Activity Selection Problem" },
  { id: "gr2", topic: "Greedy", problem: "Job Sequencing Problem" },
  { id: "gr3", topic: "Greedy", problem: "Huffman Coding" },
  { id: "gr4", topic: "Greedy", problem: "Water Connection Problem" },
  { id: "gr5", topic: "Greedy", problem: "Fractional Knapsack Problem" },
  {
    id: "gr6",
    topic: "Greedy",
    problem: "Greedy Algorithm to find Minimum number of Coins",
  },
  {
    id: "gr7",
    topic: "Greedy",
    problem: "Maximum trains for which stoppage can be provided",
  },
  { id: "gr8", topic: "Greedy", problem: "Minimum Platforms Problem" },
  {
    id: "gr9",
    topic: "Greedy",
    problem: "Buy Maximum Stocks if i stocks can be bought on i-th day",
  },
  {
    id: "gr10",
    topic: "Greedy",
    problem: "Find the minimum and maximum amount to buy all N candies",
  },
  {
    id: "gr11",
    topic: "Greedy",
    problem:
      "Minimize Cash Flow among a given set of friends who have borrowed money from each other",
  },
  {
    id: "gr12",
    topic: "Greedy",
    problem: "Minimum Cost to cut a board into squares",
  },
  {
    id: "gr13",
    topic: "Greedy",
    problem: "Check if it is possible to survive on Island",
  },
  { id: "gr14", topic: "Greedy", problem: "Find maximum meetings in one room" },
  {
    id: "gr15",
    topic: "Greedy",
    problem: "Maximum product subset of an array",
  },
  {
    id: "gr16",
    topic: "Greedy",
    problem: "Maximize array sum after K negations",
  },
  { id: "gr17", topic: "Greedy", problem: "Maximize the sum of arr[i]*i" },
  {
    id: "gr18",
    topic: "Greedy",
    problem: "Maximum sum of absolute difference of an array",
  },
  {
    id: "gr19",
    topic: "Greedy",
    problem: "Maximize sum of consecutive differences in a circular array",
  },
  {
    id: "gr20",
    topic: "Greedy",
    problem: "Minimum sum of absolute difference of pairs of two arrays",
  },
  {
    id: "gr21",
    topic: "Greedy",
    problem: "Program for Shortest Job First (or SJF) CPU Scheduling",
  },
  {
    id: "gr22",
    topic: "Greedy",
    problem: "Program for Least Recently Used (LRU) Page Replacement algorithm",
  },
  {
    id: "gr23",
    topic: "Greedy",
    problem: "Smallest subset with sum greater than all other elements",
  },
  { id: "gr24", topic: "Greedy", problem: "Chocolate Distribution Problem" },
  { id: "gr25", topic: "Greedy", problem: "DEFKIN -Defense of a Kingdom" },
  { id: "gr26", topic: "Greedy", problem: "DIEHARD-DIE HARD" },
  { id: "gr27", topic: "Greedy", problem: "GERGOVIA-Wine trading in Gergovia" },
  { id: "gr28", topic: "Greedy", problem: "Picking Up Chicks" },
  { id: "gr29", topic: "Greedy", problem: "CHOCOLA-Chocolate" },
  { id: "gr30", topic: "Greedy", problem: "ARRANGE-Arranging Amplifiers" },
  { id: "gr31", topic: "Greedy", problem: "K Centers Problem" },
  { id: "gr32", topic: "Greedy", problem: "Minimum Cost of ropes" },
  {
    id: "gr33",
    topic: "Greedy",
    problem:
      "Find smallest number with given number of digits and sum of digits",
  },
  {
    id: "gr34",
    topic: "Greedy",
    problem:
      "Rearrange characters in a string such that no two adjacent are same",
  },
  {
    id: "gr35",
    topic: "Greedy",
    problem: "Find maximum sum possible equal sum of three stacks",
  },

  // BackTracking
  { id: "btk1", topic: "BackTracking", problem: "Rat in a maze Problem" },
  {
    id: "btk2",
    topic: "BackTracking",
    problem: "Printing all solutions in N-Queen Problem",
  },
  {
    id: "btk3",
    topic: "BackTracking",
    problem: "Word Break Problem using Backtracking",
  },
  { id: "btk4", topic: "BackTracking", problem: "Remove Invalid Parentheses" },
  { id: "btk5", topic: "BackTracking", problem: "Sudoku Solver" },
  { id: "btk6", topic: "BackTracking", problem: "m Coloring Problem" },
  {
    id: "btk7",
    topic: "BackTracking",
    problem: "Print all palindromic partitions of a string",
  },
  { id: "btk8", topic: "BackTracking", problem: "Subset Sum Problem" },
  { id: "btk9", topic: "BackTracking", problem: "The Knight's tour problem" },
  { id: "btk10", topic: "BackTracking", problem: "Tug of War" },
  {
    id: "btk11",
    topic: "BackTracking",
    problem: "Find shortest safe route in a path with landmines",
  },
  { id: "btk12", topic: "BackTracking", problem: "Combinational Sum" },
  {
    id: "btk13",
    topic: "BackTracking",
    problem: "Find Maximum number possible by doing at-most K swaps",
  },
  {
    id: "btk14",
    topic: "BackTracking",
    problem: "Print all permutations of a string",
  },
  {
    id: "btk15",
    topic: "BackTracking",
    problem: "Find if there is a path of more than k length from a source",
  },
  {
    id: "btk16",
    topic: "BackTracking",
    problem: "Longest Possible Route in a Matrix with Hurdles",
  },
  {
    id: "btk17",
    topic: "BackTracking",
    problem:
      "Print all possible paths from top left to bottom right of a mXn matrix",
  },
  {
    id: "btk18",
    topic: "BackTracking",
    problem: "Partition of a set intok subsets with equal sum",
  },
  {
    id: "btk19",
    topic: "BackTracking",
    problem: "Find the K-th Permutation Sequence of first N natural numbers",
  },

  // Stacks & Queues
  {
    id: "sq1",
    topic: "Stacks & Queues",
    problem: "Implement Stack from Scratch",
  },
  {
    id: "sq2",
    topic: "Stacks & Queues",
    problem: "Implement Queue from Scratch",
  },
  {
    id: "sq3",
    topic: "Stacks & Queues",
    problem: "Implement 2 stack in an array",
  },
  {
    id: "sq4",
    topic: "Stacks & Queues",
    problem: "find the middle element of a stack",
  },
  {
    id: "sq5",
    topic: "Stacks & Queues",
    problem: 'Implement "N" stacks in an Array',
  },
  {
    id: "sq6",
    topic: "Stacks & Queues",
    problem: "Check the expression has valid or Balanced parenthesis or not.",
  },
  {
    id: "sq7",
    topic: "Stacks & Queues",
    problem: "Reverse a String using Stack",
  },
  {
    id: "sq8",
    topic: "Stacks & Queues",
    problem:
      "Design a Stack that supports getMin() in O(1) time and O(1) extra space.",
  },
  {
    id: "sq9",
    topic: "Stacks & Queues",
    problem: "Find the next Greater element",
  },
  { id: "sq10", topic: "Stacks & Queues", problem: "The celebrity Problem" },
  {
    id: "sq11",
    topic: "Stacks & Queues",
    problem: "Arithmetic Expression evaluation",
  },
  {
    id: "sq12",
    topic: "Stacks & Queues",
    problem: "Evaluation of Postfix expression",
  },
  {
    id: "sq13",
    topic: "Stacks & Queues",
    problem:
      "Implement a method to insert an element at its bottom without using any other data structure.",
  },
  {
    id: "sq14",
    topic: "Stacks & Queues",
    problem: "Reverse a stack using recursion",
  },
  {
    id: "sq15",
    topic: "Stacks & Queues",
    problem: "Sort a Stack using recursion",
  },
  {
    id: "sq16",
    topic: "Stacks & Queues",
    problem: "Merge Overlapping Intervals",
  },
  {
    id: "sq17",
    topic: "Stacks & Queues",
    problem: "Largest rectangular Area in Histogram",
  },
  {
    id: "sq18",
    topic: "Stacks & Queues",
    problem: "Length of the Longest Valid Substring",
  },
  {
    id: "sq19",
    topic: "Stacks & Queues",
    problem: "Expression contains redundant bracket or not",
  },
  {
    id: "sq20",
    topic: "Stacks & Queues",
    problem: "Implement Stack using Queue",
  },
  {
    id: "sq21",
    topic: "Stacks & Queues",
    problem: "Implement Stack using Deque",
  },
  {
    id: "sq22",
    topic: "Stacks & Queues",
    problem:
      "Stack Permutations (Check if an array is stack permutation of other)",
  },
  {
    id: "sq23",
    topic: "Stacks & Queues",
    problem: "Implement Queue using Stack",
  },
  {
    id: "sq24",
    topic: "Stacks & Queues",
    problem: 'Implement "n" queue in an array',
  },
  {
    id: "sq25",
    topic: "Stacks & Queues",
    problem: "Implement a Circular queue",
  },
  { id: "sq26", topic: "Stacks & Queues", problem: "LRU Cache Implementation" },
  {
    id: "sq27",
    topic: "Stacks & Queues",
    problem: "Reverse a Queue using recursion",
  },
  {
    id: "sq28",
    topic: "Stacks & Queues",
    problem: 'Reverse the first "K" elements of a queue',
  },
  {
    id: "sq29",
    topic: "Stacks & Queues",
    problem: "Interleave the first half of the queue with second half",
  },
  {
    id: "sq30",
    topic: "Stacks & Queues",
    problem: "Find the first circular tour that visits all Petrol Pumps",
  },
  {
    id: "sq31",
    topic: "Stacks & Queues",
    problem: "Minimum time required to rot all oranges",
  },
  {
    id: "sq32",
    topic: "Stacks & Queues",
    problem: "Distance of nearest cell having 1 in a binary matrix",
  },
  {
    id: "sq33",
    topic: "Stacks & Queues",
    problem: 'First negative integer in every window of size "k"',
  },
  {
    id: "sq34",
    topic: "Stacks & Queues",
    problem: "Check if all levels of two trees are anagrams or not.",
  },
  {
    id: "sq35",
    topic: "Stacks & Queues",
    problem:
      'Sum of minimum and maximum elements of all subarrays of size "k".',
  },
  {
    id: "sq36",
    topic: "Stacks & Queues",
    problem:
      'Minimum sum of squares of character counts in a given string after removing "k" characters.',
  },
  {
    id: "sq37",
    topic: "Stacks & Queues",
    problem:
      "Queue based approach or first non-repeating character in a stream.",
  },
  { id: "sq38", topic: "Stacks & Queues", problem: "Next Smaller Element" },

  // Heap
  {
    id: "hp1",
    topic: "Heap",
    problem: "Implement a Maxheap/MinHeap using arrays and recursion.",
  },
  { id: "hp2", topic: "Heap", problem: "Sort an Array using heap. (HeapSort)" },
  { id: "hp3", topic: "Heap", problem: "Maximum of all subarrays of size k." },
  { id: "hp4", topic: "Heap", problem: '"k" largest element in an array' },
  {
    id: "hp5",
    topic: "Heap",
    problem: "Kth smallest and largest element in an unsorted array",
  },
  { id: "hp6", topic: "Heap", problem: 'Merge "K" sorted arrays. [IMP]' },
  { id: "hp7", topic: "Heap", problem: "Merge 2 Binary Max Heaps" },
  { id: "hp8", topic: "Heap", problem: "Kth largest sum continuous subarrays" },
  { id: "hp9", topic: "Heap", problem: "Leetcode-reorganize strings" },
  {
    id: "hp10",
    topic: "Heap",
    problem: 'Merge "K" Sorted Linked Lists [V.IMP]',
  },
  { id: "hp11", topic: "Heap", problem: 'Smallest range in "K" Lists' },
  { id: "hp12", topic: "Heap", problem: "Median in a stream of Integers" },
  { id: "hp13", topic: "Heap", problem: "Check if a Binary Tree is Heap" },
  { id: "hp14", topic: "Heap", problem: 'Connect "n" ropes with minimum cost' },
  { id: "hp15", topic: "Heap", problem: "Convert BST to Min Heap" },
  { id: "hp16", topic: "Heap", problem: "Convert min heap to max heap" },
  {
    id: "hp17",
    topic: "Heap",
    problem:
      "Rearrange characters in a string such that no two adjacent are same.",
  },
  {
    id: "hp18",
    topic: "Heap",
    problem: "Minimum sum of two numbers formed from digits of an array",
  },

  // Graph
  { id: "gph1", topic: "Graph", problem: "Create a Graph, print it" },
  { id: "gph2", topic: "Graph", problem: "Implement BFS algorithm" },
  { id: "gph3", topic: "Graph", problem: "Implement DFS Algo" },
  {
    id: "gph4",
    topic: "Graph",
    problem: "Detect Cycle in Directed Graph using BFS/DFS Algo",
  },
  {
    id: "gph5",
    topic: "Graph",
    problem: "Detect Cycle in UnDirected Graph using BFS/DFS Algo",
  },
  { id: "gph6", topic: "Graph", problem: "Search in a Maze" },
  { id: "gph7", topic: "Graph", problem: "Minimum Step by Knight" },
  { id: "gph8", topic: "Graph", problem: "flood fill algo" },
  { id: "gph9", topic: "Graph", problem: "Clone a graph" },
  { id: "gph10", topic: "Graph", problem: "Making wired Connections" },
  { id: "gph11", topic: "Graph", problem: "word Ladder" },
  { id: "gph12", topic: "Graph", problem: "Dijkstra algo" },
  { id: "gph13", topic: "Graph", problem: "Implement Topological Sort" },
  {
    id: "gph14",
    topic: "Graph",
    problem:
      "Minimum time taken by each job to be completed given by a Directed Acyclic Graph",
  },
  {
    id: "gph15",
    topic: "Graph",
    problem:
      "Find whether it is possible to finish all tasks or not from given dependencies",
  },
  { id: "gph16", topic: "Graph", problem: "Find the no. of Isalnds" },
  {
    id: "gph17",
    topic: "Graph",
    problem:
      "Given a sorted Dictionary of an Alien Language, find order of characters",
  },
  { id: "gph18", topic: "Graph", problem: "Implement Kruksal's Algorithm" },
  { id: "gph19", topic: "Graph", problem: "Implement Prim's Algorithm" },
  {
    id: "gph20",
    topic: "Graph",
    problem: "Total no. of Spanning tree in a graph",
  },
  { id: "gph21", topic: "Graph", problem: "Implement Bellman Ford Algorithm" },
  { id: "gph22", topic: "Graph", problem: "Implement Floyd warshallAlgorithm" },
  { id: "gph23", topic: "Graph", problem: "Travelling Salesman Problem" },
  { id: "gph24", topic: "Graph", problem: "Graph ColouringProblem" },
  { id: "gph25", topic: "Graph", problem: "Snake and Ladders Problem" },
  { id: "gph26", topic: "Graph", problem: "Find bridge in a graph" },
  {
    id: "gph27",
    topic: "Graph",
    problem: "Count Strongly connected Components (Kosaraju Algo)",
  },
  {
    id: "gph28",
    topic: "Graph",
    problem: "Check whether a graph is Bipartite or Not",
  },
  { id: "gph29", topic: "Graph", problem: "Detect Negative cycle in a graph" },
  {
    id: "gph30",
    topic: "Graph",
    problem: "Longest path in a Directed Acyclic Graph",
  },
  { id: "gph31", topic: "Graph", problem: "Journey to the Moon" },
  { id: "gph32", topic: "Graph", problem: "Cheapest Flights Within K Stops" },
  { id: "gph33", topic: "Graph", problem: "Oliver and the Game" },
  { id: "gph34", topic: "Graph", problem: "Water Jug problem using BFS" },
  {
    id: "gph35",
    topic: "Graph",
    problem: "Find if there is a path of more thank length from a source",
  },
  { id: "gph36", topic: "Graph", problem: "M-Colouring Problem" },
  {
    id: "gph37",
    topic: "Graph",
    problem: "Minimum edges to reverse o make path from source to destination",
  },
  {
    id: "gph38",
    topic: "Graph",
    problem: "Paths to travel each nodes using each edge(Seven Bridges)",
  },
  { id: "gph39", topic: "Graph", problem: "Vertex Cover Problem" },
  {
    id: "gph40",
    topic: "Graph",
    problem: "Chinese Postman or Route Inspection",
  },
  {
    id: "gph41",
    topic: "Graph",
    problem: "Number of Triangles in a Directed and Undirected Graph",
  },
  {
    id: "gph42",
    topic: "Graph",
    problem:
      "Minimise the cashflow among a given set of friends who have borrowed money from each other",
  },
  { id: "gph43", topic: "Graph", problem: "Two Clique Problem" },

  // Trie
  { id: "tr1", topic: "Trie", problem: "Construct a trie from scratch" },
  {
    id: "tr2",
    topic: "Trie",
    problem: "Find shortest unique prefix for every word in a given list",
  },
  { id: "tr3", topic: "Trie", problem: "Word Break Problem | (Trie solution)" },
  {
    id: "tr4",
    topic: "Trie",
    problem: "Given a sequence of words, print all anagrams together",
  },
  { id: "tr5", topic: "Trie", problem: "Implement a Phone Directory" },
  {
    id: "tr6",
    topic: "Trie",
    problem: "Print unique rows in a given boolean matrix",
  },

  // Dynamic Programming
  { id: "dp1", topic: "Dynamic Programming", problem: "Coin Change Problem" },
  { id: "dp2", topic: "Dynamic Programming", problem: "Knapsack Problem" },
  {
    id: "dp3",
    topic: "Dynamic Programming",
    problem: "Binomial Coefficient Problem",
  },
  {
    id: "dp4",
    topic: "Dynamic Programming",
    problem: "Permutation Coefficient Problem",
  },
  {
    id: "dp5",
    topic: "Dynamic Programming",
    problem: "Program for nth Catalan Number",
  },
  {
    id: "dp6",
    topic: "Dynamic Programming",
    problem: "Matrix Chain Multiplication",
  },
  { id: "dp7", topic: "Dynamic Programming", problem: "Edit Distance" },
  { id: "dp8", topic: "Dynamic Programming", problem: "Subset Sum Problem" },
  {
    id: "dp9",
    topic: "Dynamic Programming",
    problem: "Friends Pairing Problem",
  },
  { id: "dp10", topic: "Dynamic Programming", problem: "Gold Mine Problem" },
  {
    id: "dp11",
    topic: "Dynamic Programming",
    problem: "Assembly Line Scheduling Problem",
  },
  {
    id: "dp12",
    topic: "Dynamic Programming",
    problem: "Painting the Fence problem",
  },
  {
    id: "dp13",
    topic: "Dynamic Programming",
    problem: "Maximize The Cut Segments",
  },
  {
    id: "dp14",
    topic: "Dynamic Programming",
    problem: "Longest Common Subsequence",
  },
  {
    id: "dp15",
    topic: "Dynamic Programming",
    problem: "Longest Repeated Subsequence",
  },
  {
    id: "dp16",
    topic: "Dynamic Programming",
    problem: "Longest Increasing Subsequence",
  },
  {
    id: "dp17",
    topic: "Dynamic Programming",
    problem: "Space Optimized Solution of LCS",
  },
  {
    id: "dp18",
    topic: "Dynamic Programming",
    problem: "LCS (Longest Common Subsequence) of three strings",
  },
  {
    id: "dp19",
    topic: "Dynamic Programming",
    problem: "Maximum Sum Increasing Subsequence",
  },
  {
    id: "dp20",
    topic: "Dynamic Programming",
    problem: "Count all subsequences having product less than K",
  },
  {
    id: "dp21",
    topic: "Dynamic Programming",
    problem: "Longest subsequence such that difference between adjacent is one",
  },
  {
    id: "dp22",
    topic: "Dynamic Programming",
    problem: "Maximum subsequence sum such that no three are consecutive",
  },
  { id: "dp23", topic: "Dynamic Programming", problem: "Egg Dropping Problem" },
  {
    id: "dp24",
    topic: "Dynamic Programming",
    problem: "Maximum Length Chain of Pairs",
  },
  {
    id: "dp25",
    topic: "Dynamic Programming",
    problem: "Maximum size square sub-matrix with all 1s",
  },
  {
    id: "dp26",
    topic: "Dynamic Programming",
    problem: "Maximum sum of pairs with specific difference",
  },
  {
    id: "dp27",
    topic: "Dynamic Programming",
    problem: "Min Cost Path Problem",
  },
  {
    id: "dp28",
    topic: "Dynamic Programming",
    problem: "Maximum difference of zeros and ones in binary string",
  },
  {
    id: "dp29",
    topic: "Dynamic Programming",
    problem: "Minimum number of jumps to reach end",
  },
  {
    id: "dp30",
    topic: "Dynamic Programming",
    problem: "Minimum cost to fill given weight in a bag",
  },
  {
    id: "dp31",
    topic: "Dynamic Programming",
    problem: "Minimum removals from array to make max-min <= K",
  },
  {
    id: "dp32",
    topic: "Dynamic Programming",
    problem: "Longest Common Substring",
  },
  {
    id: "dp33",
    topic: "Dynamic Programming",
    problem: "Count number of ways to reach a given score in a game",
  },
  {
    id: "dp34",
    topic: "Dynamic Programming",
    problem: "Count Balanced Binary Trees of Height h",
  },
  {
    id: "dp35",
    topic: "Dynamic Programming",
    problem: "Largest Sum Contiguous Subarray [V>V>V>V IMP]",
  },
  {
    id: "dp36",
    topic: "Dynamic Programming",
    problem: "Smallest sum contiguous subarray",
  },
  {
    id: "dp37",
    topic: "Dynamic Programming",
    problem: "Unbounded Knapsack (Repetition of items allowed)",
  },
  { id: "dp38", topic: "Dynamic Programming", problem: "Word Break Problem" },
  {
    id: "dp39",
    topic: "Dynamic Programming",
    problem: "Largest Independent Set Problem",
  },
  { id: "dp40", topic: "Dynamic Programming", problem: "Partition problem" },
  {
    id: "dp41",
    topic: "Dynamic Programming",
    problem: "Longest Palindromic Subsequence",
  },
  {
    id: "dp42",
    topic: "Dynamic Programming",
    problem: "Count All Palindromic Subsequence in a given String",
  },
  {
    id: "dp43",
    topic: "Dynamic Programming",
    problem: "Longest Palindromic Substring",
  },
  {
    id: "dp44",
    topic: "Dynamic Programming",
    problem: "Longest alternating subsequence",
  },
  {
    id: "dp45",
    topic: "Dynamic Programming",
    problem: "Weighted Job Scheduling",
  },
  {
    id: "dp46",
    topic: "Dynamic Programming",
    problem: "Coin game winner where every player has three choices",
  },
  {
    id: "dp47",
    topic: "Dynamic Programming",
    problem:
      "Count Derangements (Permutation such that no element appears in its original position) [IMPORTANT]",
  },
  {
    id: "dp48",
    topic: "Dynamic Programming",
    problem: "Maximum profit by buying and selling a share at most twice [IMP]",
  },
  {
    id: "dp49",
    topic: "Dynamic Programming",
    problem: "Optimal Strategy for a Game",
  },
  {
    id: "dp50",
    topic: "Dynamic Programming",
    problem: "Optimal Binary Search Tree",
  },
  {
    id: "dp51",
    topic: "Dynamic Programming",
    problem: "Palindrome Partitioning Problem",
  },
  { id: "dp52", topic: "Dynamic Programming", problem: "Word Wrap Problem" },
  {
    id: "dp53",
    topic: "Dynamic Programming",
    problem: "Mobile Numeric Keypad Problem [IMP]",
  },
  {
    id: "dp54",
    topic: "Dynamic Programming",
    problem: "Boolean Parenthesization Problem",
  },
  {
    id: "dp55",
    topic: "Dynamic Programming",
    problem: "Largest rectangular sub-matrix whose sum is 0",
  },
  {
    id: "dp56",
    topic: "Dynamic Programming",
    problem:
      "Largest area rectangular sub-matrix with equal number of 1's and O's [IMP]",
  },
  {
    id: "dp57",
    topic: "Dynamic Programming",
    problem: "Maximum sum rectangle in a 2D matrix",
  },
  {
    id: "dp58",
    topic: "Dynamic Programming",
    problem: "Maximum profit by buying and selling a share at most k times",
  },
  {
    id: "dp59",
    topic: "Dynamic Programming",
    problem: "Find if a string is interleaved of two other strings",
  },
  {
    id: "dp60",
    topic: "Dynamic Programming",
    problem: "Maximum Length of Pair Chain",
  },

  // Bit Manipulation
  {
    id: "bm1",
    topic: "Bit Manipulation",
    problem: "Count set bits in an integer",
  },
  {
    id: "bm2",
    topic: "Bit Manipulation",
    problem:
      "Find the two non-repeating elements in an array of repeating elements",
  },
  {
    id: "bm3",
    topic: "Bit Manipulation",
    problem: "Count number of bits to be flipped to convert A to B",
  },
  {
    id: "bm4",
    topic: "Bit Manipulation",
    problem: "Count total set bits in all numbers from 1 to n",
  },
  {
    id: "bm5",
    topic: "Bit Manipulation",
    problem: "Program to find whether a no is power of two",
  },
  {
    id: "bm6",
    topic: "Bit Manipulation",
    problem: "Find position of the only set bit",
  },
  { id: "bm7", topic: "Bit Manipulation", problem: "Copy set bits in a range" },
  {
    id: "bm8",
    topic: "Bit Manipulation",
    problem:
      "Divide two integers without using multiplication, division and mod operator",
  },
  {
    id: "bm9",
    topic: "Bit Manipulation",
    problem: "Calculate square of a number without using *, / and pow()",
  },
  { id: "bm10", topic: "Bit Manipulation", problem: "Power Set" },
];

const topics = ["All", ...new Set(dsaQuestions.map((q) => q.topic))];

export default function App() {
  const [activeTab, setActiveTab] = useState("list");

  // Theme and UI States
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const local = window.localStorage.getItem(DARK_MODE_KEY);
      if (local !== null) return local === "true";
    } catch (e) {}
    return true; // default
  });

  const [appTheme, setAppTheme] = useState(() => {
    try {
      return window.localStorage.getItem(THEME_KEY) || "violet";
    } catch (e) {}
    return "violet";
  });

  useEffect(() => {
    window.localStorage.setItem(DARK_MODE_KEY, isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    window.localStorage.setItem(THEME_KEY, appTheme);
  }, [appTheme]);

  // Initialize progress
  const [progress, setProgress] = useState(() => {
    try {
      const local = window.localStorage.getItem(STORAGE_KEY);
      if (local) return JSON.parse(local);
      const cookie = getCookie(STORAGE_KEY);
      if (cookie) return JSON.parse(cookie);
    } catch (e) {
      console.error("Failed to load progress", e);
    }
    return {};
  });

  const [collapsedDates, setCollapsedDates] = useState({});

  // Initialize topic collapse state dynamically based on progress
  const [collapsedTopics, setCollapsedTopics] = useState(() => {
    const initial = {};
    const grouped = {};
    dsaQuestions.forEach((q) => {
      if (!grouped[q.topic]) grouped[q.topic] = [];
      grouped[q.topic].push(q);
    });

    Object.entries(grouped).forEach(([topic, questions]) => {
      const solved = questions.filter((q) => progress[q.id]).length;
      initial[topic] = solved === 0 || solved === questions.length;
    });
    return initial;
  });

  const [selectedTopic, setSelectedTopic] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleQuestion = (qId) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const dateString = `${year}-${month}-${day}`;

    const newProgress = { ...progress };

    if (newProgress[qId]) {
      delete newProgress[qId];
    } else {
      newProgress[qId] = {
        date: dateString,
        timestamp: now.getTime(),
      };
    }

    setProgress(newProgress);

    try {
      const dataStr = JSON.stringify(newProgress);
      window.localStorage.setItem(STORAGE_KEY, dataStr);
      setCookie(STORAGE_KEY, dataStr);
    } catch (error) {
      console.error("Error saving progress:", error);
    }
  };

  const toggleDateCollapse = (date) =>
    setCollapsedDates((prev) => ({ ...prev, [date]: !prev[date] }));
  const toggleTopicCollapse = (topic) =>
    setCollapsedTopics((prev) => ({ ...prev, [topic]: !prev[topic] }));

  const filteredQuestions = useMemo(() => {
    return dsaQuestions.filter((q) => {
      const matchesTopic = selectedTopic === "All" || q.topic === selectedTopic;
      const matchesSearch = q.problem
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesTopic && matchesSearch;
    });
  }, [selectedTopic, searchQuery]);

  const questionsByTopic = useMemo(() => {
    const grouped = {};
    filteredQuestions.forEach((q) => {
      if (!grouped[q.topic]) grouped[q.topic] = [];
      grouped[q.topic].push(q);
    });
    return grouped;
  }, [filteredQuestions]);

  const totalQuestions = dsaQuestions.length;
  const totalCompleted = Object.keys(progress).length;
  const progressPercentage =
    totalQuestions === 0
      ? 0
      : Math.round((totalCompleted / totalQuestions) * 100);

  const todayString = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }, [progress]);

  const questionsCompletedToday = Object.values(progress).filter(
    (p) => p.date === todayString,
  ).length;

  const topicsTackledCount = useMemo(() => {
    const solvedIds = Object.keys(progress);
    const solvedTopics = new Set(
      dsaQuestions.filter((q) => solvedIds.includes(q.id)).map((q) => q.topic),
    );
    return solvedTopics.size;
  }, [progress]);

  // --- Streak Mechanism ---
  const currentStreak = useMemo(() => {
    if (!progress || Object.keys(progress).length === 0) return 0;

    const dates = [...new Set(Object.values(progress).map((p) => p.date))].sort(
      (a, b) => new Date(b) - new Date(a),
    );
    const getDayStr = (dateObj) =>
      `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
    const today = new Date();
    const todayStr = getDayStr(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getDayStr(yesterday);

    if (dates[0] !== todayStr && dates[0] !== yesterdayStr) return 0;

    let streak = 0;
    let currDate = new Date(dates[0]);

    for (let i = 0; i < dates.length; i++) {
      if (dates[i] === getDayStr(currDate)) {
        streak++;
        currDate.setDate(currDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [progress]);

  const historyByDate = useMemo(() => {
    const grouped = {};
    Object.entries(progress).forEach(([qId, data]) => {
      if (!grouped[data.date]) grouped[data.date] = [];
      const questionData = dsaQuestions.find((q) => q.id === qId);
      if (questionData) {
        grouped[data.date].push({ ...questionData, timestamp: data.timestamp });
      }
    });
    const sortedDates = Object.keys(grouped).sort(
      (a, b) => new Date(b) - new Date(a),
    );
    sortedDates.forEach((date) =>
      grouped[date].sort((a, b) => b.timestamp - a.timestamp),
    );
    return { grouped, sortedDates };
  }, [progress]);

  const activeTheme = themesConfig[appTheme][isDarkMode ? "dark" : "light"];

  const themeClasses = {
    ...activeTheme,
    // Base derivations handled by extended config
  };

  return (
    <div className={isDarkMode ? "dark" : ""}>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        ::-webkit-scrollbar { width: 14px; height: 14px; }
        ::-webkit-scrollbar-track { background: ${themeClasses.scrollHover}; }
        ::-webkit-scrollbar-thumb {
          background-color: ${themeClasses.appBg};
          border-radius: 9999px;
          border: 4px solid ${themeClasses.hexBg};
          background-clip: padding-box;
          transition: background-color 0.3s ease;
        }
        ::-webkit-scrollbar-thumb:hover {
          background-color: ${themeClasses.scrollHover};
          border-width: 3px;
        }
        html { scroll-behavior: smooth; }
        body { overscroll-behavior-y: auto; }
        @keyframes ripple { to { transform: scale(4); opacity: 0; } }
        .animate-ripple { animation: ripple 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards; }
      `,
        }}
      />
      <div
        className={`min-h-screen ${themeClasses.appBg} ${themeClasses.textPrimary} font-sans transition-colors duration-300 ${themeClasses.selection} pb-12`}
      >
        {/* Top App Bar with tinted Frosted Glass */}
        <header
          className={`${themeClasses.appBg}/80 backdrop-blur-xl sticky top-0 z-30 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 transition-all duration-300 border-b ${themeClasses.outlineVariant}`}
        >
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center w-full sm:w-auto justify-between sm:justify-start gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`${themeClasses.primaryContainer} ${themeClasses.onPrimaryContainer} p-2.5 rounded-full transition-colors duration-300`}
                >
                  <Code2 size={24} strokeWidth={2.5} />
                </div>
                <h1 className="text-xl sm:text-2xl font-medium tracking-tight">
                  DSA Tracker
                </h1>
              </div>

              {/* Mobile Controls */}
              <div className="flex sm:hidden items-center gap-1">
                <div
                  className={`flex items-center p-1 rounded-full ${themeClasses.surface} gap-1.5`}
                >
                  {Object.keys(themesConfig).map((t) => (
                    <Pressable
                      key={t}
                      onClick={() => setAppTheme(t)}
                      className={`w-9 h-9 rounded-full flex items-center justify-center active:scale-90`}
                      aria-label={`Select ${t} theme`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-300 ${appTheme === t ? "scale-125 shadow-sm" : "opacity-60"}`}
                        style={{ backgroundColor: themesConfig[t].color }}
                      >
                        {appTheme === t && (
                          <CheckCircle2
                            size={12}
                            className="text-white opacity-90"
                            strokeWidth={4}
                          />
                        )}
                      </div>
                    </Pressable>
                  ))}
                </div>
                <Pressable
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`w-10 h-10 flex items-center justify-center rounded-full ${themeClasses.surface} active:scale-[0.85] active:rounded-xl`}
                  aria-label="Toggle Dark Mode"
                >
                  <div className="relative w-[20px] h-[20px] flex items-center justify-center">
                    <Sun
                      className={`absolute transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isDarkMode ? "-rotate-90 opacity-0 scale-50" : "rotate-0 opacity-100 scale-100"} ${themeClasses.textPrimary}`}
                      size={20}
                    />
                    <Moon
                      className={`absolute transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isDarkMode ? "rotate-0 opacity-100 scale-100" : "rotate-90 opacity-0 scale-50"} ${themeClasses.textPrimary}`}
                      size={20}
                    />
                  </div>
                </Pressable>
              </div>
            </div>

            {/* Segmented Tab Button */}
            <div
              className={`relative flex items-center p-1.5 rounded-full w-full sm:w-[320px] ${themeClasses.surface} z-0`}
            >
              <div
                className={`absolute top-1.5 bottom-1.5 w-[calc(50%-0.375rem)] rounded-full ${themeClasses.primaryContainer} shadow-sm transition-all duration-300 ease-out -z-10 ${
                  activeTab === "list" ? "translate-x-0" : "translate-x-full"
                }`}
              />
              <Pressable
                onClick={() => setActiveTab("list")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium active:scale-[0.96] active:rounded-[14px] ${
                  activeTab === "list"
                    ? themeClasses.onPrimaryContainer
                    : `${themeClasses.textSecondary} hover:${themeClasses.textPrimary}`
                }`}
              >
                <ListTodo size={18} />
                <span>Practice</span>
              </Pressable>
              <Pressable
                onClick={() => setActiveTab("history")}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-medium active:scale-[0.96] active:rounded-[14px] ${
                  activeTab === "history"
                    ? themeClasses.onPrimaryContainer
                    : `${themeClasses.textSecondary} hover:${themeClasses.textPrimary}`
                }`}
              >
                <Calendar size={18} />
                <span>Timeline</span>
              </Pressable>
            </div>

            {/* Desktop Controls */}
            <div className="hidden sm:flex items-center gap-2">
              <div
                className={`flex items-center p-1 rounded-full ${themeClasses.surface}`}
              >
                {Object.keys(themesConfig).map((t) => (
                  <Pressable
                    key={t}
                    onClick={() => setAppTheme(t)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-90`}
                    aria-label={`Select ${t} theme`}
                  >
                    <div
                      className={`w-7 h-7 flex items-center justify-center transition-all duration-300 ${appTheme === t ? "scale-120 shadow-sm rounded-full" : "opacity-60 scale-90 hover:opacity-100 hover:scale-110 rounded-md"}`}
                      style={{ backgroundColor: themesConfig[t].color }}
                    >
                      {appTheme === t && (
                        <CheckCircle2
                          size={12}
                          className="text-white opacity-90"
                          strokeWidth={4}
                        />
                      )}
                    </div>
                  </Pressable>
                ))}
              </div>
              <Pressable
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`w-12 h-12 flex items-center justify-center ${isDarkMode ? `rounded-lg ${themeClasses.primaryBgSoft}` : `rounded-full ${themeClasses.surface}`}  active:scale-[0.85] active:rounded-[14px]`}
                aria-label="Toggle Dark Mode"
              >
                <div className="relative w-[22px] h-[22px] flex items-center justify-center">
                  <Sun
                    className={`absolute transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isDarkMode ? "-rotate-90 opacity-0 scale-50" : "rotate-0 opacity-100 scale-100"} ${themeClasses.textPrimary}`}
                    size={22}
                  />
                  <Moon
                    className={`absolute transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isDarkMode ? "rotate-0 opacity-100 scale-100" : "rotate-90 opacity-0 scale-50"} ${themeClasses.textPrimary}`}
                    size={22}
                  />
                </div>
              </Pressable>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col gap-6 sm:gap-8 items-start">
          {/* Dashboard Stats Cards */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 lg:gap-6 z-10">
            <div
              className={`group relative overflow-hidden rounded-[32px] p-6 sm:p-7 flex flex-col justify-between cursor-default transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-2xl ${themeClasses.shadowHover} ${themeClasses.primaryContainer} ${themeClasses.onPrimaryContainer}`}
            >
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 ease-out"></div>

              <div className="flex justify-between items-start mb-8 relative z-10">
                <div>
                  <h2 className="text-sm font-bold tracking-widest uppercase opacity-80 mb-2 flex items-center gap-2">
                    Progress
                    {currentStreak > 0 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-orange-500/20 text-orange-600 dark:bg-orange-400/20 dark:text-orange-300 border border-orange-500/20 shadow-[0_0_10px_rgba(249,115,22,0.15)] animate-pulse">
                        <Flame size={12} strokeWidth={3} />
                        {currentStreak} {currentStreak === 1 ? "Day" : "Days"}
                      </span>
                    )}
                  </h2>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl lg:text-5xl font-black tracking-tighter">
                      {totalCompleted}
                    </span>
                    <span className="text-lg lg:text-xl font-medium opacity-70">
                      / {totalQuestions}
                    </span>
                  </div>
                </div>
                <div
                  className={`p-4 rounded-[20px] transition-all duration-500 group-hover:rotate-12 group-hover:scale-110 ${themeClasses.cardIconBg} ${themeClasses.cardIconText}`}
                >
                  <Target size={28} strokeWidth={2.5} />
                </div>
              </div>
              <div className="relative z-10">
                <div className="flex justify-between text-sm mb-3 font-bold opacity-90">
                  <span>Completion</span>
                  <span>{progressPercentage}%</span>
                </div>
                <div
                  className={`w-full h-3 rounded-full overflow-hidden ${isDarkMode ? "bg-black/20" : "bg-white/50"}`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out relative overflow-hidden ${themeClasses.primaryBg}`}
                    style={{ width: `${progressPercentage}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-full -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></div>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`group relative overflow-hidden rounded-[32px] p-6 sm:p-7 flex flex-col justify-between cursor-default transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/20 ${isDarkMode ? "bg-[#005230] text-[#C8E6C9]" : "bg-[#C8E6C9] text-[#003820]"}`}
            >
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700 ease-out"></div>

              <div className="flex justify-between items-start mb-6 relative z-10">
                <div>
                  <h2 className="text-sm font-bold tracking-widest uppercase opacity-80 mb-2">
                    Today's Activity
                  </h2>
                  <span className="text-4xl lg:text-5xl font-black tracking-tighter">
                    {questionsCompletedToday}
                  </span>
                </div>
                <div
                  className={`p-4 rounded-[20px] transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110 ${isDarkMode ? "bg-[#003820] text-[#81C995]" : "bg-[#A7D8B1] text-[#005230]"}`}
                >
                  <Activity size={28} strokeWidth={2.5} />
                </div>
              </div>
              <div
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 self-start relative z-10 font-bold ${isDarkMode ? "bg-[#003820] text-[#C8E6C9]" : "bg-white/50 text-[#003820]"}`}
              >
                <Clock size={18} />
                <span className="text-sm">
                  {questionsCompletedToday > 0
                    ? "Great momentum!"
                    : "Build your streak"}
                </span>
              </div>
            </div>

            <div
              className={`group relative overflow-hidden rounded-[32px] p-6 sm:p-7 flex flex-col justify-between cursor-default transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-2xl hover:shadow-rose-500/20 sm:col-span-2 md:col-span-1 ${isDarkMode ? "bg-[#7D5260] text-[#FFD8E4]" : "bg-[#FFD8E4] text-[#31111D]"}`}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-[2] transition-transform duration-700 ease-out"></div>

              <div className="flex justify-between items-start mb-6 relative z-10">
                <div>
                  <h2 className="text-sm font-bold tracking-widest uppercase opacity-80 mb-2">
                    Topics Mastered
                  </h2>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl lg:text-5xl font-black tracking-tighter">
                      {topicsTackledCount}
                    </span>
                    <span className="text-lg lg:text-xl font-medium opacity-70">
                      / {topics.length - 1}
                    </span>
                  </div>
                </div>
                <div
                  className={`p-4 rounded-[20px] transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110 ${isDarkMode ? "bg-[#492532] text-[#FFB1C8]" : "bg-[#FFB1C8] text-[#492532]"}`}
                >
                  <BookOpen size={28} strokeWidth={2.5} />
                </div>
              </div>
              <p className="text-sm font-bold opacity-90 relative z-10 leading-relaxed">
                Keep expanding your knowledge base.
              </p>
            </div>
          </div>

          <div className="w-full space-y-6">
            {activeTab === "list" && (
              <div className="space-y-6">
                {/* Toolbar */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div
                    className={`relative flex-1 flex items-center ${themeClasses.surface} rounded-[28px] px-2 border ${themeClasses.outlineVariant} ${themeClasses.focusRing} transition-colors shadow-sm`}
                  >
                    <Search
                      className={`ml-3 ${themeClasses.textSecondary}`}
                      size={20}
                    />
                    <input
                      type="text"
                      placeholder="Search DSA problems..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full bg-transparent border-none py-3.5 px-3 focus:outline-none focus:ring-0 text-base ${themeClasses.textPrimary} placeholder:text-opacity-60`}
                    />
                  </div>

                  <div className="relative min-w-[200px]" ref={dropdownRef}>
                    <Pressable
                      onClick={() => setIsFilterOpen(!isFilterOpen)}
                      className={`w-full flex items-center justify-between ${themeClasses.surface} rounded-[28px] border active:scale-[0.98] active:rounded-[16px] ${isFilterOpen ? themeClasses.primaryBorder : themeClasses.outlineVariant} py-3.5 px-4 shadow-sm`}
                    >
                      <div className="flex items-center gap-3">
                        <Filter
                          className={`${isFilterOpen ? themeClasses.primaryText : themeClasses.textSecondary} transition-colors duration-300`}
                          size={18}
                        />
                        <span
                          className={`text-base font-medium ${themeClasses.textPrimary}`}
                        >
                          {selectedTopic}
                        </span>
                      </div>
                      <ChevronDown
                        className={`${themeClasses.textSecondary} transition-transform duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${isFilterOpen ? "rotate-180" : ""}`}
                        size={18}
                      />
                    </Pressable>

                    <div
                      className={`absolute top-[calc(100%+8px)] left-0 right-0 z-50 origin-top ${themeClasses.surfaceHigh} rounded-[24px] shadow-xl border ${themeClasses.outlineVariant} overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.4,0,0.2,1)] ${isFilterOpen ? "opacity-100 scale-y-100 translate-y-0 pointer-events-auto" : "opacity-0 scale-y-95 -translate-y-2 pointer-events-none"}`}
                    >
                      <div className="max-h-72 overflow-y-auto py-2 flex flex-col">
                        {topics.map((t) => (
                          <Pressable
                            key={t}
                            onClick={() => {
                              setSelectedTopic(t);
                              setIsFilterOpen(false);
                            }}
                            className={`w-full text-left px-5 py-5 text-sm font-medium transition-colors duration-200 ${
                              selectedTopic === t
                                ? `${themeClasses.primaryBgSoft} ${themeClasses.primaryText}`
                                : `${themeClasses.textPrimary} hover:bg-black/5 dark:hover:bg-white/5`
                            }`}
                          >
                            <span className="block text-left -mt-2.5 w-full">{t}</span>
                          </Pressable>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {Object.keys(questionsByTopic).length === 0 ? (
                  <div
                    className={`p-12 text-center rounded-[24px] ${themeClasses.surface} border-2 border-dashed ${themeClasses.outlineVariant}`}
                  >
                    <div
                      className={`inline-flex justify-center items-center w-16 h-16 rounded-full ${themeClasses.primaryBgSoft} ${themeClasses.primaryText} mb-4`}
                    >
                      <Search size={28} />
                    </div>
                    <p className="text-lg font-medium">No questions found.</p>
                    <p className={`text-sm ${themeClasses.textSecondary} mt-1`}>
                      Try adjusting your search or filters.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Object.entries(questionsByTopic).map(
                      ([topic, questions]) => {
                        const isCollapsed = collapsedTopics[topic];
                        const completedInTopic = questions.filter(
                          (q) => progress[q.id],
                        ).length;
                        const isTopicComplete =
                          completedInTopic === questions.length &&
                          questions.length > 0;

                        return (
                          <div
                            key={topic}
                            className={`${themeClasses.surface} rounded-[24px] overflow-hidden transition-all duration-300 border ${themeClasses.outlineVariant}`}
                          >
                            <Pressable
                              onClick={() => toggleTopicCollapse(topic)}
                              className={`w-full px-5 sm:px-6 py-4 flex items-center justify-between active:bg-black/5 dark:active:bg-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${!isCollapsed ? "border-b " + themeClasses.outlineVariant : ""}`}
                            >
                              <div className="flex items-center gap-3 sm:gap-4">
                                <div
                                  className={`p-1.5 rounded-full transition-transform duration-300 ${isCollapsed ? "" : "rotate-90"}`}
                                >
                                  <ChevronRight
                                    size={20}
                                    className={themeClasses.textSecondary}
                                  />
                                </div>
                                <h2
                                  className={`text-lg sm:text-xl font-medium ${themeClasses.textPrimary} tracking-tight text-left`}
                                >
                                  {topic}
                                </h2>
                                {isTopicComplete && (
                                  <span
                                    className={`hidden sm:flex items-center gap-1 px-2.5 py-1 text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300 rounded-full`}
                                  >
                                    <CheckCircle2 size={12} weight="fill" />{" "}
                                    Mastery
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3">
                                <div
                                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-300 ${
                                    isTopicComplete
                                      ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300"
                                      : `${themeClasses.primaryBgSoft} ${themeClasses.primaryText}`
                                  }`}
                                >
                                  {completedInTopic} / {questions.length}
                                </div>
                              </div>
                            </Pressable>

                            <div
                              className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}
                            >
                              <div className="overflow-hidden">
                                <ul
                                  className={`divide-y ${themeClasses.outlineVariant}`}
                                >
                                  {questions.map((q) => {
                                    const isCompleted = !!progress[q.id];
                                    return (
                                      <Pressable
                                        as="li"
                                        key={q.id}
                                        onClick={() => toggleQuestion(q.id)}
                                        className={`group px-5 py-4 flex items-start sm:items-center gap-4 cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${isCompleted ? `${themeClasses.primaryBgSoft} opacity-90` : ""}`}
                                      >
                                        <span
                                          className={`mt-0.5 sm:mt-0 flex-shrink-0 transition-all duration-300 group-active:scale-75 group-active:rounded-[8px] ${
                                            isCompleted
                                              ? `${themeClasses.primaryText} drop-shadow-sm`
                                              : `${themeClasses.textSecondary} group-hover:${themeClasses.primaryText}`
                                          }`}
                                        >
                                          {isCompleted ? (
                                            <CheckCircle2
                                              size={26}
                                              strokeWidth={2}
                                            />
                                          ) : (
                                            <Circle size={26} strokeWidth={2} />
                                          )}
                                        </span>
                                        <div className="flex-1 min-w-0 pr-2">
                                          <p
                                            className={`text-base font-medium leading-snug transition-all ${
                                              isCompleted
                                                ? `line-through decoration-2 ${themeClasses.primaryText}`
                                                : themeClasses.textPrimary
                                            }`}
                                          >
                                            {q.problem}
                                          </p>
                                        </div>
                                      </Pressable>
                                    );
                                  })}
                                </ul>
                              </div>
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === "history" && (
              <div className="w-full">
                {historyByDate.sortedDates.length === 0 ? (
                  <div
                    className={`text-center py-20 rounded-[32px] ${themeClasses.surface} border-2 border-dashed border-opacity-30 ${themeClasses.primaryBorder}`}
                  >
                    <div
                      className={`inline-flex justify-center items-center w-20 h-20 rounded-full ${themeClasses.primaryBgSoft} ${themeClasses.primaryText} mb-6`}
                    >
                      <Calendar className="h-10 w-10" />
                    </div>
                    <h3 className="text-xl font-medium tracking-tight mb-2">
                      Your timeline is empty
                    </h3>
                    <p className={`text-base ${themeClasses.textSecondary}`}>
                      Start conquering algorithms to build your streak.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {historyByDate.sortedDates.map((date) => {
                      const questionsCompleted = historyByDate.grouped[date];
                      const isCollapsed = collapsedDates[date];
                      const dateObj = new Date(date);
                      const isToday = todayString === date;
                      const displayDate = isToday
                        ? "Today"
                        : dateObj.toLocaleDateString(undefined, {
                            weekday: "short",
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          });

                      return (
                        <div
                          key={date}
                          className={`${themeClasses.surface} rounded-[24px] overflow-hidden transition-all duration-300 border ${themeClasses.outlineVariant}`}
                        >
                          <Pressable
                            onClick={() => toggleDateCollapse(date)}
                            className={`w-full px-5 sm:px-6 py-4 flex items-center justify-between active:bg-black/5 dark:active:bg-white/5 hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${!isCollapsed ? "border-b " + themeClasses.outlineVariant : ""}`}
                          >
                            <div className="flex items-center gap-3 sm:gap-4">
                              <div
                                className={`p-1.5 rounded-full transition-transform duration-300 ${isCollapsed ? "" : "rotate-90"}`}
                              >
                                <ChevronRight
                                  size={20}
                                  className={themeClasses.textSecondary}
                                />
                              </div>
                              <h2
                                className={`text-lg sm:text-xl font-medium ${themeClasses.textPrimary}`}
                              >
                                {displayDate}
                              </h2>
                              {isToday && (
                                <span
                                  className={`px-2.5 py-1 text-xs font-semibold ${themeClasses.primaryBgSoft} ${themeClasses.primaryText} rounded-full`}
                                >
                                  Active Session
                                </span>
                              )}
                            </div>
                            <div className="flex items-center">
                              <span
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors duration-300 ${isToday ? `${themeClasses.primaryBg} ${themeClasses.activeText}` : `${themeClasses.primaryBgSoft} ${themeClasses.primaryText}`}`}
                              >
                                {questionsCompleted.length} solved
                              </span>
                            </div>
                          </Pressable>

                          <div
                            className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${isCollapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}
                          >
                            <div className="overflow-hidden">
                              <ul
                                className={`divide-y ${themeClasses.outlineVariant}`}
                              >
                                {questionsCompleted.map((q) => (
                                  <li
                                    key={q.id}
                                    className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 hover:bg-black/5 dark:hover:bg-white/5 transition-colors`}
                                  >
                                    <div className="flex-1 min-w-0">
                                      <p
                                        className={`text-base font-medium ${themeClasses.textPrimary} mb-1 sm:mb-1.5 truncate`}
                                      >
                                        {q.problem}
                                      </p>
                                      <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] uppercase tracking-wider font-semibold ${themeClasses.primaryBgSoft} ${themeClasses.primaryText}`}
                                      >
                                        {q.topic}
                                      </span>
                                    </div>
                                    <div
                                      className={`text-sm font-medium ${themeClasses.textSecondary} flex items-center gap-1.5`}
                                    >
                                      <Clock size={14} />
                                      {new Date(q.timestamp).toLocaleTimeString(
                                        [],
                                        { hour: "2-digit", minute: "2-digit" },
                                      )}
                                    </div>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
