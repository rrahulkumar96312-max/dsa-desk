import type { DSAProblem } from '../types';

const nowISO = new Date().toISOString();

function seed(
  id: string,
  title: string,
  topic: string,
  pattern: string,
  difficulty: DSAProblem['difficulty'],
  platformUrl: string,
  timeComplexity: string,
  spaceComplexity: string,
  hint: string,
  approach: string,
  mistakes: string,
  codeSnippet: string
): DSAProblem {
  return {
    id,
    title,
    topic,
    pattern,
    difficulty,
    status: 'todo',
    platformUrl,
    confidence: 0,
    timeComplexity,
    spaceComplexity,
    hint,
    approach,
    mistakes,
    codeLanguage: 'cpp',
    codeSnippet,
    stage: 0,
    intervalDays: 0,
    nextRevisionDate: null,
    lastRevisedDate: null,
    revisionHistory: [],
    createdAt: nowISO,
    updatedAt: nowISO,
  };
}

export const starterProblems: DSAProblem[] = [
  seed(
    'p-two-sum',
    'Two Sum',
    'Arrays & Hashing',
    'Complement Hash Map',
    'Easy',
    'https://leetcode.com/problems/two-sum/',
    'O(n)',
    'O(n)',
    'While scanning element x, ask: have I already seen (target - x)?',
    'Store value -> index in an unordered_map as you iterate. Check complement BEFORE inserting current element so you never reuse the same index.',
    'Inserting before checking causes target = 2*nums[i] to match the same element twice.',
    `vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) return {seen[need], i};
        seen[nums[i]] = i;
    }
    return {};
}`
  ),
  seed(
    'p-contains-dup',
    'Contains Duplicate',
    'Arrays & Hashing',
    'Hash Set Lookup',
    'Easy',
    'https://leetcode.com/problems/contains-duplicate/',
    'O(n)',
    'O(n)',
    'Track visited numbers in a set and exit on the first repeat.',
    'Iterate through the array; if current number exists in unordered_set, return true. Otherwise insert it.',
    'Sorting works in O(n log n) with O(1) extra space, but mutates the input array unless copied.',
    `bool containsDuplicate(vector<int>& nums) {
    unordered_set<int> seen;
    for (int x : nums) {
        if (!seen.insert(x).second) return true;
    }
    return false;
}`
  ),
  seed(
    'p-valid-anagram',
    'Valid Anagram',
    'Arrays & Hashing',
    'Frequency Array',
    'Easy',
    'https://leetcode.com/problems/valid-anagram/',
    'O(n)',
    'O(1)',
    'Two strings are anagrams if every character has net frequency 0.',
    'Check lengths first. Use a fixed array of size 26; increment for s[i] and decrement for t[i]. Verify all entries are 0.',
    'Forgetting the initial length mismatch check or assuming uppercase/Unicode fits in size 26.',
    `bool isAnagram(string s, string t) {
    if (s.size() != t.size()) return false;
    int freq[26] = {0};
    for (size_t i = 0; i < s.size(); i++) {
        freq[s[i] - 'a']++;
        freq[t[i] - 'a']--;
    }
    for (int c : freq) if (c != 0) return false;
    return true;
}`
  ),
  seed(
    'p-group-anagrams',
    'Group Anagrams',
    'Arrays & Hashing',
    'Canonical Key Grouping',
    'Medium',
    'https://leetcode.com/problems/group-anagrams/',
    'O(n * k)',
    'O(n * k)',
    'What identical signature do all anagrams share without sorting every word?',
    'Build a 26-letter frequency signature string (or sort each word in O(k log k)) and group words in an unordered_map<string, vector<string>>.',
    'Concatenating raw counts without a delimiter breaks when counts >= 10 (e.g., "11" vs "1" + "1").',
    `vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> mp;
    for (const string& s : strs) {
        int freq[26] = {0};
        for (char c : s) freq[c - 'a']++;
        string key;
        for (int i = 0; i < 26; i++) {
            key += '#' + to_string(freq[i]);
        }
        mp[key].push_back(s);
    }
    vector<vector<string>> res;
    for (auto& [k, group] : mp) res.push_back(move(group));
    return res;
}`
  ),
  seed(
    'p-kadane',
    'Maximum Subarray',
    'Arrays & Hashing',
    "Kadane's Algorithm",
    'Medium',
    'https://leetcode.com/problems/maximum-subarray/',
    'O(n)',
    'O(1)',
    'If the running sum before nums[i] is negative, drop it and start fresh at nums[i].',
    'Maintain curSum = max(nums[i], curSum + nums[i]) and best = max(best, curSum). Initialize both with nums[0].',
    'Initializing best = 0 fails when every element in the array is negative.',
    `int maxSubArray(vector<int>& nums) {
    int cur = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); i++) {
        cur = max(nums[i], cur + nums[i]);
        best = max(best, cur);
    }
    return best;
}`
  ),
  seed(
    'p-subarray-sum-k',
    'Subarray Sum Equals K',
    'Arrays & Hashing',
    'Prefix Sum + Hash Map',
    'Medium',
    'https://leetcode.com/problems/subarray-sum-equals-k/',
    'O(n)',
    'O(n)',
    'A subarray (l..r] sums to k when prefix[r] - prefix[l] == k.',
    'Keep a running prefix sum and a map of prefix sum frequencies initialized with {0: 1}. Add freq[prefix - k] before incrementing freq[prefix].',
    'Forgetting freq[0] = 1 misses subarrays that start at index 0. Sliding window fails with negative numbers.',
    `int subarraySum(vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    freq[0] = 1;
    int sum = 0, count = 0;
    for (int x : nums) {
        sum += x;
        if (freq.count(sum - k)) count += freq[sum - k];
        freq[sum]++;
    }
    return count;
}`
  ),
  seed(
    'p-valid-palindrome',
    'Valid Palindrome',
    'Two Pointers',
    'Opposite Ends',
    'Easy',
    'https://leetcode.com/problems/valid-palindrome/',
    'O(n)',
    'O(1)',
    'Skip non-alphanumeric characters from both ends and compare lowercased characters.',
    'Use two pointers l = 0, r = n - 1. Advance until both point to alphanumeric chars; compare tolower(s[l]) vs tolower(s[r]).',
    'Remember to cast char to unsigned char before calling isalnum/tolower in C++ to avoid UB.',
    `bool isPalindrome(string s) {
    int l = 0, r = (int)s.size() - 1;
    while (l < r) {
        while (l < r && !isalnum((unsigned char)s[l])) l++;
        while (l < r && !isalnum((unsigned char)s[r])) r--;
        if (tolower((unsigned char)s[l]) != tolower((unsigned char)s[r]))
            return false;
        l++;
        r--;
    }
    return true;
}`
  ),
  seed(
    'p-3sum',
    '3Sum',
    'Two Pointers',
    'Sort + Two Pointers',
    'Medium',
    'https://leetcode.com/problems/3sum/',
    'O(n^2)',
    'O(1)',
    'Sort first, fix one index i, then solve Two Sum II on the right half while skipping duplicates.',
    'Sort nums. For each i (skip duplicate nums[i]), run l = i + 1 and r = n - 1. On sum == 0, push triplet and advance both pointers skipping equal values.',
    'Not skipping duplicate values for i, l, or r produces duplicate triplets in the output.',
    `vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> res;
    int n = nums.size();
    for (int i = 0; i < n - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = n - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum == 0) {
                res.push_back({nums[i], nums[l], nums[r]});
                while (l < r && nums[l] == nums[l + 1]) l++;
                while (l < r && nums[r] == nums[r - 1]) r--;
                l++; r--;
            } else if (sum < 0) l++;
            else r--;
        }
    }
    return res;
}`
  ),
  seed(
    'p-container-water',
    'Container With Most Water',
    'Two Pointers',
    'Greedy Two Pointers',
    'Medium',
    'https://leetcode.com/problems/container-with-most-water/',
    'O(n)',
    'O(1)',
    'Moving the taller wall can only shrink width without raising the limiting height.',
    'Start at both ends. Compute area = min(h[l], h[r]) * (r - l). Move the pointer with the smaller height inward.',
    'Confusing this with Trapping Rain Water — here you only need one pair of walls, not sum of trapped units.',
    `int maxArea(vector<int>& height) {
    int l = 0, r = (int)height.size() - 1, best = 0;
    while (l < r) {
        int h = min(height[l], height[r]);
        best = max(best, h * (r - l));
        if (height[l] < height[r]) l++;
        else r--;
    }
    return best;
}`
  ),
  seed(
    'p-buy-sell-stock',
    'Best Time to Buy and Sell Stock',
    'Sliding Window',
    'Running Minimum',
    'Easy',
    'https://leetcode.com/problems/best-time-to-buy-and-sell-stock/',
    'O(n)',
    'O(1)',
    'To maximize profit selling on day i, you want the lowest buy price seen before day i.',
    'Track minPrice seen so far and update maxProfit = max(maxProfit, price - minPrice) on each day.',
    'Trying to sell before buying by taking global max - global min.',
    `int maxProfit(vector<int>& prices) {
    int minPrice = INT_MAX, best = 0;
    for (int p : prices) {
        minPrice = min(minPrice, p);
        best = max(best, p - minPrice);
    }
    return best;
}`
  ),
  seed(
    'p-longest-substr',
    'Longest Substring Without Repeating Characters',
    'Sliding Window',
    'Variable Window + Last Index',
    'Medium',
    'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
    'O(n)',
    'O(1)',
    'When a char repeats inside the current window, jump left pointer to lastSeen[c] + 1.',
    'Maintain array last[256] initialized to -1. For each right index r, if last[s[r]] >= l, move l = last[s[r]] + 1. Update last[s[r]] = r and best length.',
    'Setting l = last[s[r]] + 1 unconditionally can move l backward when an old duplicate lies left of l.',
    `int lengthOfLongestSubstring(string s) {
    vector<int> last(256, -1);
    int l = 0, best = 0;
    for (int r = 0; r < (int)s.size(); r++) {
        unsigned char c = s[r];
        if (last[c] >= l) l = last[c] + 1;
        last[c] = r;
        best = max(best, r - l + 1);
    }
    return best;
}`
  ),
  seed(
    'p-binary-search',
    'Binary Search',
    'Binary Search',
    'Classic Halving',
    'Easy',
    'https://leetcode.com/problems/binary-search/',
    'O(log n)',
    'O(1)',
    'Always compute mid safely with l + (r - l) / 2 to avoid integer overflow.',
    'While l <= r, compare nums[mid] with target and discard half the search space.',
    'Mixing l < r vs l <= r invariants or updating r = mid when using l <= r causes infinite loops.',
    `int search(vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) l = mid + 1;
        else r = mid - 1;
    }
    return -1;
}`
  ),
  seed(
    'p-rotated-search',
    'Search in Rotated Sorted Array',
    'Binary Search',
    'Sorted Half Detection',
    'Medium',
    'https://leetcode.com/problems/search-in-rotated-sorted-array/',
    'O(log n)',
    'O(1)',
    'At any mid index, at least one of [l..mid] or [mid..r] is strictly sorted.',
    'Check if nums[l] <= nums[mid] to identify the sorted half. If target falls inside that sorted range, narrow into it; otherwise search the other half.',
    'Using strict < instead of <= in nums[l] <= nums[mid] breaks when l == mid (2-element subarray).',
    `int search(vector<int>& nums, int target) {
    int l = 0, r = (int)nums.size() - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (nums[l] <= nums[mid]) {
            if (target >= nums[l] && target < nums[mid]) r = mid - 1;
            else l = mid + 1;
        } else {
            if (target > nums[mid] && target <= nums[r]) l = mid + 1;
            else r = mid - 1;
        }
    }
    return -1;
}`
  ),
  seed(
    'p-koko-bananas',
    'Koko Eating Bananas',
    'Binary Search',
    'Binary Search on Answer',
    'Medium',
    'https://leetcode.com/problems/koko-eating-bananas/',
    'O(n log m)',
    'O(1)',
    'The minimum feasible speed k is monotonic: if speed k finishes in time, k+1 also finishes.',
    'Binary search speed k in [1, max(piles)]. Compute total ceiling hours with (pile + k - 1) / k. If hours <= h, try smaller k.',
    'Summing hours in int can overflow when piles are large and k = 1; use long long.',
    `int minEatingSpeed(vector<int>& piles, int h) {
    int l = 1, r = *max_element(piles.begin(), piles.end());
    while (l < r) {
        int mid = l + (r - l) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) r = mid;
        else l = mid + 1;
    }
    return l;
}`
  ),
  seed(
    'p-valid-parens',
    'Valid Parentheses',
    'Stack & Queue',
    'Matching Stack',
    'Easy',
    'https://leetcode.com/problems/valid-parentheses/',
    'O(n)',
    'O(n)',
    'Every closing bracket must match the most recently opened unmatched bracket.',
    'Push opening brackets onto a stack. On a closing bracket, check stack is non-empty and top matches; pop. At end, stack must be empty.',
    'Forgetting to check st.empty() before st.top() or forgetting to return st.empty() at the end.',
    `bool isValid(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((c == ')' && top != '(') ||
                (c == ']' && top != '[') ||
                (c == '}' && top != '{')) return false;
        }
    }
    return st.empty();
}`
  ),
  seed(
    'p-daily-temps',
    'Daily Temperatures',
    'Stack & Queue',
    'Monotonic Decreasing Stack',
    'Medium',
    'https://leetcode.com/problems/daily-temperatures/',
    'O(n)',
    'O(n)',
    'Keep indices of days still waiting for a warmer day on a decreasing stack.',
    'For each day i, while stack top day is cooler than temps[i], pop idx and set ans[idx] = i - idx. Push i.',
    'Pushing temperature values instead of indices loses the distance information.',
    `vector<int> dailyTemperatures(vector<int>& temps) {
    int n = temps.size();
    vector<int> ans(n, 0);
    stack<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && temps[i] > temps[st.top()]) {
            int idx = st.top(); st.pop();
            ans[idx] = i - idx;
        }
        st.push(i);
    }
    return ans;
}`
  ),
  seed(
    'p-reverse-ll',
    'Reverse Linked List',
    'Linked List',
    'Iterative Pointer Flip',
    'Easy',
    'https://leetcode.com/problems/reverse-linked-list/',
    'O(n)',
    'O(1)',
    'Save next before breaking cur->next, then flip cur->next = prev.',
    'Use prev = nullptr and cur = head. Loop: save next = cur->next, set cur->next = prev, advance prev = cur and cur = next.',
    'Overwriting cur->next before storing next disconnects the rest of the list.',
    `ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* cur = head;
    while (cur != nullptr) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}`
  ),
  seed(
    'p-ll-cycle',
    'Linked List Cycle',
    'Linked List',
    "Floyd's Tortoise & Hare",
    'Easy',
    'https://leetcode.com/problems/linked-list-cycle/',
    'O(n)',
    'O(1)',
    'If there is a cycle, a fast pointer (+2) eventually laps a slow pointer (+1).',
    'Move slow by 1 and fast by 2 while fast && fast->next. If slow == fast, return true.',
    'Checking fast->next->next without guarding fast->next causes a null dereference.',
    `bool hasCycle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast && fast->next) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`
  ),
  seed(
    'p-merge-two-ll',
    'Merge Two Sorted Lists',
    'Linked List',
    'Dummy Head Node',
    'Easy',
    'https://leetcode.com/problems/merge-two-sorted-lists/',
    'O(n + m)',
    'O(1)',
    'A dummy node eliminates special-case logic for initializing the merged head.',
    'Create ListNode dummy(0) and tail = &dummy. Attach the smaller node while both lists exist, then attach whichever list remains.',
    'Returning dummy->next after allocating dummy on the heap leaks memory; allocate dummy on the stack.',
    `ListNode* mergeTwoLists(ListNode* a, ListNode* b) {
    ListNode dummy(0);
    ListNode* tail = &dummy;
    while (a && b) {
        if (a->val <= b->val) { tail->next = a; a = a->next; }
        else { tail->next = b; b = b->next; }
        tail = tail->next;
    }
    tail->next = a ? a : b;
    return dummy.next;
}`
  ),
  seed(
    'p-invert-tree',
    'Invert Binary Tree',
    'Trees & BST',
    'DFS Post/Pre-order',
    'Easy',
    'https://leetcode.com/problems/invert-binary-tree/',
    'O(n)',
    'O(h)',
    'Swap left and right children at every node, then recursively invert subtrees.',
    'Base case: if (!root) return nullptr. Swap root->left and root->right, recurse on both, return root.',
    'Forgetting the null base case or returning null when swapping fails silently.',
    `TreeNode* invertTree(TreeNode* root) {
    if (!root) return nullptr;
    swap(root->left, root->right);
    invertTree(root->left);
    invertTree(root->right);
    return root;
}`
  ),
  seed(
    'p-max-depth-tree',
    'Maximum Depth of Binary Tree',
    'Trees & BST',
    'Bottom-up DFS',
    'Easy',
    'https://leetcode.com/problems/maximum-depth-of-binary-tree/',
    'O(n)',
    'O(h)',
    'Depth of a node is 1 + max(depth(left), depth(right)).',
    'Base case returns 0 for nullptr; otherwise return 1 + max(maxDepth(root->left), maxDepth(root->right)).',
    'Space complexity is O(h), which is O(n) for a skewed tree, not always O(log n).',
    `int maxDepth(TreeNode* root) {
    if (!root) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}`
  ),
  seed(
    'p-validate-bst',
    'Validate Binary Search Tree',
    'Trees & BST',
    'Range Bounds DFS',
    'Medium',
    'https://leetcode.com/problems/validate-binary-search-tree/',
    'O(n)',
    'O(h)',
    'Checking only left < root < right locally is not enough — pass (minVal, maxVal) bounds down.',
    'Recurse with strict open bounds (lo, hi) using long long limits. Left gets (lo, node->val), right gets (node->val, hi).',
    'Using INT_MIN / INT_MAX fails when a node value itself equals INT_MIN or INT_MAX.',
    `bool dfs(TreeNode* node, long long lo, long long hi) {
    if (!node) return true;
    if (node->val <= lo || node->val >= hi) return false;
    return dfs(node->left, lo, node->val) &&
           dfs(node->right, node->val, hi);
}
bool isValidBST(TreeNode* root) {
    return dfs(root, LLONG_MIN, LLONG_MAX);
}`
  ),
  seed(
    'p-level-order',
    'Binary Tree Level Order Traversal',
    'Trees & BST',
    'BFS Queue Snapshot',
    'Medium',
    'https://leetcode.com/problems/binary-tree-level-order-traversal/',
    'O(n)',
    'O(w)',
    'Capture int sz = q.size() at the start of each level so you do not mix nodes from the next depth.',
    'Push root to queue. While queue not empty, iterate sz times popping front, recording val, and pushing non-null children.',
    'Using q.size() directly in the for-loop condition causes the loop to run across multiple levels.',
    `vector<vector<int>> levelOrder(TreeNode* root) {
    vector<vector<int>> res;
    if (!root) return res;
    queue<TreeNode*> q;
    q.push(root);
    while (!q.empty()) {
        int sz = q.size();
        vector<int> level;
        for (int i = 0; i < sz; i++) {
            TreeNode* node = q.front(); q.pop();
            level.push_back(node->val);
            if (node->left) q.push(node->left);
            if (node->right) q.push(node->right);
        }
        res.push_back(move(level));
    }
    return res;
}`
  ),
  seed(
    'p-subsets',
    'Subsets',
    'Recursion & Backtracking',
    'Pick / Skip Backtracking',
    'Medium',
    'https://leetcode.com/problems/subsets/',
    'O(n * 2^n)',
    'O(n)',
    'Every node in the recursion tree represents a valid subset.',
    'Push current path immediately. Loop i from start to n-1: push nums[i], recurse with i+1, then pop_back().',
    'Forgetting path.pop_back() after recursion corrupts sibling branches.',
    `void backtrack(int start, vector<int>& nums, vector<int>& path,
               vector<vector<int>>& res) {
    res.push_back(path);
    for (int i = start; i < (int)nums.size(); i++) {
        path.push_back(nums[i]);
        backtrack(i + 1, nums, path, res);
        path.pop_back();
    }
}`
  ),
  seed(
    'p-climbing-stairs',
    'Climbing Stairs',
    'Dynamic Programming',
    '1D Fibonacci DP',
    'Easy',
    'https://leetcode.com/problems/climbing-stairs/',
    'O(n)',
    'O(1)',
    'Ways to reach step n = ways(n-1) + ways(n-2).',
    'Keep only the previous two values (prev2, prev1) and roll forward from step 3 to n.',
    'Plain recursion without memoization is O(2^n) and times out around n = 45.',
    `int climbStairs(int n) {
    if (n <= 2) return n;
    int prev2 = 1, prev1 = 2;
    for (int i = 3; i <= n; i++) {
        int cur = prev1 + prev2;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`
  ),
  seed(
    'p-house-robber',
    'House Robber',
    'Dynamic Programming',
    'Take / Skip 1D DP',
    'Medium',
    'https://leetcode.com/problems/house-robber/',
    'O(n)',
    'O(1)',
    'At each house: best = max(skip_it = prev1, rob_it = prev2 + nums[i]).',
    'Roll two variables prev2 and prev1 across the array. Return prev1.',
    'Assuming you can just compare even-index sum vs odd-index sum (fails on [2, 1, 1, 2]).',
    `int rob(vector<int>& nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int cur = max(prev1, prev2 + x);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`
  ),
  seed(
    'p-coin-change',
    'Coin Change',
    'Dynamic Programming',
    'Unbounded Knapsack DP',
    'Medium',
    'https://leetcode.com/problems/coin-change/',
    'O(amount * c)',
    'O(amount)',
    'dp[a] is the fewest coins needed to make amount a.',
    'Initialize dp[0..amount] = amount + 1, set dp[0] = 0. For each a from 1 to amount, try every coin <= a: dp[a] = min(dp[a], 1 + dp[a - coin]).',
    'Initializing with INT_MAX without checking causes INT_MAX + 1 integer overflow. Greedy fails on coins [1, 3, 4], amount 6.',
    `int coinChange(vector<int>& coins, int amount) {
    int INF = amount + 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a) dp[a] = min(dp[a], 1 + dp[a - c]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`
  ),
  seed(
    'p-num-islands',
    'Number of Islands',
    'Graphs',
    'Grid DFS Flood Fill',
    'Medium',
    'https://leetcode.com/problems/number-of-islands/',
    'O(m * n)',
    'O(m * n)',
    'Each unvisited land cell starts one DFS/BFS that sinks its entire connected island.',
    'Scan every cell. When grid[r][c] == "1", increment count and DFS in 4 directions marking visited cells as "0".',
    'Marking visited after pushing into a BFS queue instead of before causes duplicate enqueues and TLE.',
    `void dfs(vector<vector<char>>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1')
        return;
    g[r][c] = '0';
    dfs(g, r + 1, c); dfs(g, r - 1, c);
    dfs(g, r, c + 1); dfs(g, r, c - 1);
}`
  ),
];
