# CPX-06E — Restore Club rail for direct Campus routing
Date: 2026-12-14. Test only. Base dfd16a5bc22937da8b9555e040b52dcb3633daec. Build suffix cpx06e.

## Exact previous run
CPX-06D run 49353292369: full regression 428/428 and retained legacy 19/19 PASS, PWA inventory PASS. Owner landscape (including real promotion -> Academy history) PASS. The single remaining failure class is the Home recommended training facility on Classic mobile and desktop. Other 14/16 profiles passed. Recorded mobile list share 21/21 >=70%, minimum 76%; desktop list + profile share 14/14 >=70%, range 88.2-91.8%. Desktop list alone 68-70%; no complete matrix claim.

## Cause and targeted correction
Source inspection: when Academy is selected, makePages() restores mfw-rule3-academy-active on the Club workspace after rendering. CSS hides its direct section rail. launcherGroups() places the native Campus dialog and launcher inside this rail as an action, not inside a semantic tab panel. Generic reveal() only revealed hidden semantic tab ancestors, so it could not expose the rail. The CPX-03 academy candidate route can therefore leave this selection remembered before the Home recommendation. This explains a hidden open child or the previous patch's fallback without a visible child. Candidate fix at the shared reveal boundary: switch the actual Club workspace to its existing overview only when the target is inside the suppressed rail, then preserve existing ancestor reveal and native parent/child opening. Academy content itself keeps its layout; other workspaces unchanged. No extra menus, save changes, engine changes, CSS overrides or new navigation layers.

## Verification
Executed extracted production reveal() regression: academy target unchanged, rail-owned target switches overview before nested reveal, normal visible rail and non-Club targets unchanged. JS parse workspace + worker PASS. Added explicit actual-click Academy -> Home -> Campus route to existing Classic mobile/desktop audit; same career bytes, same recommendation, exact visible facility and parent Back retained. No bypass or forced clicks. Verified previous changed hashes and signature, regenerated 79-entry inventory, entry alias and manifest release. Full integrated CI on this SHA is pending; browser and physical Android/live Google acceptance not claimed. Production HOLD.

## Next
Check exact CPX-06E run. If practical and regression gates pass, complete CX handover and resume user-facing development rather than adding redundant tests. Keep Rule of 3, 70/30 and simple economy.
