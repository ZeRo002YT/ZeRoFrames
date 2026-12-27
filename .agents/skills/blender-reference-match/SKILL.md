---
name: blender-reference-match
description: Use when building or refining a Blender character from approved 2D artwork, comparing renders to reference views, or correcting character likeness before rigging.
---

# Blender reference match

Work in a user-designated standalone output folder. Preserve originals. Keep versioned blend files, renders and review notes together. Never install dependencies, edit project settings or import into Unreal as part of this workflow.

## Establish access

Inspect available tools. Prefer MifBlender if exposed. Call bl_status and inspect available tool schemas before use. Otherwise use an existing Blender connector or local Blender scripting. Test with a scratch scene and verify a saved preview opens. Avoid editing an unrelated active scene. If no Blender execution path exists, explain the missing access and prepare the view plan only. Never claim a render was made without inspecting it.

This independent workflow requires no Kiln installation. If Kiln is separately available, use applicable reference inventory and validation guidance only. Never assume connector interchangeability.

## Match the artwork

1. Identify the approved design and label the actual views. Separate reference artwork from previous attempts. Record visible details, hidden surfaces, contradictions and chosen assumptions. Ask only if conflicting designs change identity. Treat unseen angles as design guesses. Preserve the source expression. For SGPD Character 01 default to a serious restrained face, tank top, shorts, stylized low-poly forms, cel shading and bold outlines unless the approved image differs.
2. Set up one camera per view. Match pose, yaw, pitch, perspective, framing and resolution before judging geometry. Use orthographic cameras for true turnaround sheets. Align ground and centerline and lock cameras. Keep one shared 3D model. Never warp the reference, paint it onto a plane or change geometry per camera to raise a score.
3. Block out large volumes first. Compare head-to-body ratio, shoulder and hip widths, elbows, wrists, knees, limb thickness and stance. Check front, profile, back and three-quarter renders. Mark any view without artwork as inspection only. Check depth and intersections in a rotation.
4. Work on the face in a separate close-up. Compare hairline and hair mass, eye centers and spacing, brow angles, nose projection, mouth corners, jaw and chin. Preserve asymmetry. Then refine clothing cut, folds, hems and clearances. Keep clothing editable.
5. Render flat silhouettes and shaded previews separately. Compare aligned overlays or side-by-side crops. Inspect palette, shadow bands and line thickness under consistent lighting. If available, call bl_compare_to_reference using its actual schema for each matched pair. Record raw scores and settings. Never infer 3D accuracy from a pixel score.

## Optional landmark measurement

With Node.js 18+ run node "<skill folder>/scripts/landmarks.cjs" ref.json render.json. Prepare both files from visible corresponding points on identically framed images in pixels from top left. Example format for each file

    {"view":"front","height":900,"points":{"chin":[510,235],"leftEyeOnScreen":[465,164]}}

Use the same reference subject height in pixels in both files, or reference head height for a separate face pass. Never normalize each render independently. Use identical names. The script measures supplied coordinates only. Positive dx means the render point is farther right, positive dy lower. Rank by displacement as a percentage of reference height. Mark estimated points and avoid precision claims. Without coordinates or Node, record qualitative differences.

## Correct and review

Save a baseline. Fix the biggest identity or silhouette error first, then rerender every camera. Log version, view, discrepancy, edit, remaining error and regressions. Retain the best shared version. If two passes stall, diagnose camera or reference conflicts and show the unresolved choice. Never chase a score by sacrificing likeness.

Deliver the editable blend, matched pairs, face crop, inspection angles and short mismatch list. State which views were inferred. Stop for visual approval before rigging. Only when requested after approval, check mesh normals, topology at bending joints, UVs, weights and clothing during elbow, knee and shoulder bends. Report clipping and any untested poses. Stop before Unreal integration.
