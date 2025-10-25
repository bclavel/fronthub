# Manual Testing Checklist: Authentication & User Management

## Overview
This checklist guides QA engineers through manual testing scenarios for the authentication feature. Complete all test cases across multiple browsers and devices to ensure feature quality and accessibility.

## Test Execution Instructions
- Mark each test case as: ✅ Pass | ❌ Fail | ⚠️ Partial | ⏭️ Skipped
- Document any failures with screenshots and reproduction steps
- Test on all specified browsers and devices
- Report accessibility issues immediately

---

## 1. Sign Up Flow

### 1.1 Valid Credentials - Desktop
**Test Case:** User can create account with valid email and password on desktop browser

**Steps:**
1. Navigate to `/auth/signup` in Chrome desktop
2. Enter valid email (e.g., `test@example.com`)
3. Enter password with 8+ characters (e.g., `password123`)
4. Optionally enter first name and last name
5. Click "Create Account" button
6. Observe loading state during submission
7. Verify redirect to dashboard (`/`)
8. Verify session persists (refresh page, still authenticated)

**Expected Result:**
- Form submits successfully
- Submit button shows "Creating account..." during loading
- User redirected to dashboard
- Session persists across page refresh

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 1.2 Valid Credentials - Mobile
**Test Case:** User can create account on mobile devices

**Steps:**
1. Open `/auth/signup` on iPhone Safari or Android Chrome
2. Enter valid email
3. Enter password (8+ characters)
4. Enter optional first/last name
5. Tap "Create Account" button
6. Verify submit button is tappable (44x44 minimum touch target)

**Expected Result:**
- Form is fully responsive
- All fields are easily tappable
- Keyboard appears appropriately (email keyboard for email field)
- Submission works correctly

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Devices Tested:**
- [ ] iPhone (Safari)
- [ ] Android (Chrome)
- [ ] Tablet (iPad/Android)

**Notes:**
_______________________________________________

### 1.3 Duplicate Email Error
**Test Case:** System prevents duplicate email registration

**Steps:**
1. Create account with email `duplicate@example.com`
2. Sign out
3. Attempt to create another account with `duplicate@example.com`
4. Submit form

**Expected Result:**
- Error message displayed: "This email is already registered. Please sign in instead."
- User not created
- Form remains on sign-up page
- Error message is visible and readable

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 1.4 Validation Errors
**Test Case:** Client-side validation shows appropriate errors

**Steps:**
1. Navigate to `/auth/signup`
2. Test invalid email format (e.g., `notanemail`)
3. Test short password (less than 8 characters)
4. Test empty required fields
5. Observe validation error messages

**Expected Result:**
- Email validation error: "Please enter a valid email address"
- Password validation error: "Password must be at least 8 characters long"
- Errors appear inline below form fields
- Errors are red text on light red background
- Form submission disabled until valid

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 2. Sign In Flow

### 2.1 Correct Credentials
**Test Case:** User can sign in with correct email and password

**Steps:**
1. Create an account (or use existing test account)
2. Sign out
3. Navigate to `/auth/signin`
4. Enter registered email
5. Enter correct password
6. Click "Sign In" button
7. Observe loading state
8. Verify redirect to dashboard

**Expected Result:**
- Form submits successfully
- Submit button shows "Signing in..." during loading
- User redirected to dashboard
- User is authenticated

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 2.2 Incorrect Password
**Test Case:** System rejects incorrect password

**Steps:**
1. Navigate to `/auth/signin`
2. Enter valid registered email
3. Enter incorrect password
4. Click "Sign In" button

**Expected Result:**
- Error message displayed: "Incorrect email or password. Please try again."
- User not signed in
- Form remains on sign-in page
- No session created

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 2.3 Non-existent Email
**Test Case:** System rejects non-existent email

**Steps:**
1. Navigate to `/auth/signin`
2. Enter email that hasn't been registered
3. Enter any password
4. Click "Sign In" button

**Expected Result:**
- Error message displayed: "Incorrect email or password. Please try again."
- Generic error (doesn't reveal whether email exists)
- User not signed in

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 2.4 Case-Insensitive Email
**Test Case:** Email lookup is case-insensitive

**Steps:**
1. Sign up with email `test@example.com`
2. Sign out
3. Sign in with `TEST@EXAMPLE.COM` (uppercase)
4. Use same password

**Expected Result:**
- Sign in succeeds
- Case of email doesn't matter
- User authenticated successfully

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 3. Session Management

### 3.1 Session Persistence
**Test Case:** Session persists after browser refresh

**Steps:**
1. Sign in to application
2. Navigate to dashboard or any protected page
3. Refresh browser (F5 or Cmd+R)
4. Verify still authenticated

**Expected Result:**
- User remains signed in after refresh
- No redirect to sign-in page
- User data still accessible

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 3.2 Sign Out Functionality
**Test Case:** Sign out clears session and redirects

**Steps:**
1. Sign in to application
2. Navigate to dashboard
3. Click user avatar/menu in navigation
4. Click "Sign Out" button
5. Observe redirect

**Expected Result:**
- User redirected to `/auth/signin`
- Session cleared (cookies removed)
- Attempting to access protected routes redirects to sign-in

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 3.3 Session Duration
**Test Case:** Session lasts for 30 days

**Automated Test Note:** This test requires extended time. Manual verification:

**Steps:**
1. Sign in to application
2. Note the current date/time
3. Keep browser open and occasionally refresh (every few days)
4. After 30 days, attempt to access protected route

**Expected Result:**
- Session remains valid for up to 30 days
- After 30 days, session expires and user redirected to sign-in

**Status:** ⬜ Not Tested | ⏭️ Skipped (time-intensive)

**Notes:**
_______________________________________________

---

## 4. Protected Routes

### 4.1 Unauthenticated Access Blocked
**Test Case:** Unauthenticated users cannot access protected routes

**Steps:**
1. Open browser in incognito/private mode
2. Attempt to navigate directly to `/dashboard` (or `/profile`)
3. Observe redirect behavior

**Expected Result:**
- Immediately redirected to `/auth/signin`
- URL includes callbackUrl parameter (e.g., `/auth/signin?callbackUrl=/dashboard`)
- After signing in, user redirected to original destination

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 4.2 Authenticated Users Redirected from Auth Pages
**Test Case:** Signed-in users cannot access signin/signup pages

**Steps:**
1. Sign in to application
2. Manually navigate to `/auth/signin` in URL bar
3. Observe redirect

**Expected Result:**
- Immediately redirected to dashboard (`/`)
- Cannot access sign-in page while authenticated

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 5. Profile Page

### 5.1 Profile Display - Complete Data
**Test Case:** Profile page shows all user information

**Steps:**
1. Sign in with account that has firstName and lastName
2. Navigate to `/profile` (or click profile link in nav)
3. Verify all fields are displayed

**Expected Result:**
- Email displayed correctly
- First name displayed
- Last name displayed
- Avatar initial badge shown (e.g., "JD" for John Doe)
- "Member since" date formatted correctly (e.g., "January 15, 2025")
- No edit buttons or forms (view-only)

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 5.2 Profile Display - Minimal Data
**Test Case:** Profile page handles missing optional fields

**Steps:**
1. Create account without firstName and lastName
2. Navigate to profile page

**Expected Result:**
- Email displayed
- Avatar initial generated from email (e.g., "TE" for test@example.com)
- "Member since" date shown
- firstName and lastName fields not shown (since not provided)

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 6. Keyboard Navigation

### 6.1 Sign Up Form Navigation
**Test Case:** User can navigate sign-up form using keyboard only

**Steps:**
1. Navigate to `/auth/signup`
2. Use only keyboard (Tab, Shift+Tab, Enter, Escape)
3. Tab through all form fields
4. Fill in fields using keyboard
5. Submit form with Enter key

**Expected Result:**
- All form fields are keyboard accessible
- Tab order is logical (email -> password -> firstName -> lastName -> button)
- Focus indicators are visible on all elements
- Form can be submitted with Enter key
- Link to sign-in page is keyboard accessible

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 6.2 Sign In Form Navigation
**Test Case:** User can navigate sign-in form using keyboard only

**Steps:**
1. Navigate to `/auth/signin`
2. Tab through all elements
3. Fill in and submit form using only keyboard

**Expected Result:**
- All fields keyboard accessible
- Logical tab order
- Visible focus indicators
- Can submit with Enter

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 6.3 Navigation Menu Keyboard Access
**Test Case:** User menu is keyboard accessible

**Steps:**
1. Sign in to application
2. Tab to navigation bar
3. Tab to user avatar/menu trigger
4. Press Enter or Space to open dropdown
5. Tab through menu items
6. Select "Sign Out" with Enter

**Expected Result:**
- Avatar/menu trigger is focusable
- Dropdown opens on Enter/Space
- Menu items are keyboard navigable
- Sign out works via keyboard

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 7. Screen Reader Accessibility

### 7.1 Form Labels Announced
**Test Case:** Screen reader announces form labels and errors

**Steps:**
1. Enable screen reader (VoiceOver on Mac, NVDA on Windows)
2. Navigate to `/auth/signup`
3. Tab through form fields
4. Listen to announcements

**Expected Result:**
- Each field's label is announced (e.g., "Email", "Password")
- Field type is announced (e.g., "text field", "password field")
- Required fields identified
- Error messages announced when validation fails
- Submit button labeled clearly

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Screen Reader Used:**
- [ ] VoiceOver (macOS)
- [ ] NVDA (Windows)
- [ ] JAWS (Windows)

**Notes:**
_______________________________________________

### 7.2 Error Announcements
**Test Case:** Validation errors are announced to screen readers

**Steps:**
1. Enable screen reader
2. Navigate to `/auth/signup`
3. Submit form with invalid data
4. Listen for error announcements

**Expected Result:**
- Errors announced via aria-live region
- Specific error messages read aloud
- User informed of what to fix

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 8. Browser Compatibility

### 8.1 Chrome
**Test Case:** All features work in Chrome (latest version)

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Version Tested:** _________________

**Notes:**
_______________________________________________

### 8.2 Firefox
**Test Case:** All features work in Firefox (latest version)

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Version Tested:** _________________

**Notes:**
_______________________________________________

### 8.3 Safari
**Test Case:** All features work in Safari (latest version)

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Version Tested:** _________________

**Notes:**
_______________________________________________

### 8.4 Edge
**Test Case:** All features work in Microsoft Edge (latest version)

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Version Tested:** _________________

**Notes:**
_______________________________________________

---

## 9. Device Testing

### 9.1 iPhone (Safari)
**Test Case:** All features work on iPhone

**Steps:**
1. Test sign up flow
2. Test sign in flow
3. Test session persistence
4. Test profile viewing
5. Test sign out
6. Verify responsive design

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Device/OS:** _________________

**Notes:**
_______________________________________________

### 9.2 Android Phone (Chrome)
**Test Case:** All features work on Android

**Steps:**
1. Test all authentication flows
2. Verify touch targets are adequate (44x44 minimum)
3. Test form input keyboards
4. Verify responsive layout

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Device/OS:** _________________

**Notes:**
_______________________________________________

### 9.3 Tablet (iPad or Android)
**Test Case:** All features work on tablets

**Steps:**
1. Test in both portrait and landscape orientations
2. Verify layout adapts correctly
3. Test all authentication workflows

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Device/OS:** _________________

**Notes:**
_______________________________________________

### 9.4 Desktop (1920x1080 and higher)
**Test Case:** UI looks good on large displays

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Resolution Tested:** _________________

**Notes:**
_______________________________________________

### 9.5 Small Mobile (320px width)
**Test Case:** UI works on smallest mobile screens

**Steps:**
1. Set browser to 320px width
2. Test all forms
3. Verify no horizontal scrolling
4. Verify all elements visible and usable

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 10. Security Verification

### 10.1 Password Masking
**Test Case:** Password fields are masked by default

**Steps:**
1. Navigate to sign-up or sign-in page
2. Type password in password field
3. Verify characters are masked (dots or asterisks)

**Expected Result:**
- Password characters not visible as typed
- Masked with dots or asterisks

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

### 10.2 Session Cookie Security
**Test Case:** Session cookies are httpOnly and secure

**Steps:**
1. Sign in to application
2. Open browser DevTools -> Application/Storage -> Cookies
3. Inspect session cookie (likely named next-auth.session-token)
4. Check cookie flags

**Expected Result:**
- HttpOnly flag is set (cookie not accessible via JavaScript)
- Secure flag is set in production (HTTPS only)
- SameSite is set to 'Lax'

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## 11. Error States

### 11.1 Network Error Handling
**Test Case:** Application handles network failures gracefully

**Steps:**
1. Open DevTools -> Network
2. Set throttling to "Offline"
3. Attempt to sign in or sign up
4. Observe error handling

**Expected Result:**
- User-friendly error message displayed
- Form remains usable
- No application crash
- Retry possible when back online

**Status:** ⬜ Not Tested | ✅ Pass | ❌ Fail | ⚠️ Partial

**Notes:**
_______________________________________________

---

## Test Summary

**Total Test Cases:** 34

**Passed:** _____ / 34

**Failed:** _____ / 34

**Partial:** _____ / 34

**Skipped:** _____ / 34

**Critical Bugs Found:** _____

**Minor Bugs Found:** _____

**Tested By:** _________________________

**Date:** _____________________________

**Overall Status:** ✅ Ready for Production | ⚠️ Minor Issues | ❌ Major Issues

**Sign-off:** _________________________

---

## Bug Reporting Template

When documenting bugs, use the following format:

**Bug ID:** [Unique identifier]

**Severity:** Critical | High | Medium | Low

**Test Case:** [Which test case from this checklist]

**Steps to Reproduce:**
1. ...
2. ...
3. ...

**Expected Result:** ...

**Actual Result:** ...

**Browser/Device:** ...

**Screenshots:** [Attach screenshots]

**Notes:** ...
