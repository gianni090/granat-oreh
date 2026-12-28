-- LV119 Web 12. Read-only datum check after FBX import into an empty scene.
-- Coordinates are in the FBX world system, X right, Y negative down plan, Z up.
(
 local walls = getNodeByName "Walls_18" exact:true
 if walls == undefined then
 (
  messageBox "Import LV119_Web12.fbx first. Missing Walls_18." title:"LV119"
 )
 else
 (
  local mm = units.decodeValue "1mm"
  local m = snapshotAsMesh walls
  local checks = #(#(1,11370), #(1,7960), #(2,-21920), #(3,3350))
  local report = "LV119 Web 12 / wall planes (mm)\n"
  for check in checks do
  (
   local axis = check[1]
   local target = check[2]
   local a = 1e9
   local b = 1e9
   for i = 1 to m.numverts do
   (
    local p = (getVert m i) * walls.objectTransform
    local v = p[axis]/mm
    if (abs v) < (abs a) do a = v
    if (abs (v-target)) < (abs (b-target)) do b = v
   )
   local status = if (abs a <= 1 and abs (b-target) <= 1) then "OK" else "CHECK"
   report += ((#("X","Y","Z"))[axis] + " " + ((abs target) as string) + " / " + ((abs (b-a)) as string) + " " + status + "\n")
  )
  report += "Only control planes. Inspect glazing, openings, furniture and clearances manually."
  format "%\n" report
  messageBox report title:"LV119 / scale and orientation"
 )
)
