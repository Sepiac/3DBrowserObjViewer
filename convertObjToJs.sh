echo "const vs= ["
awk '/^v / {print "  {x: "$2", y: "$3", z: "$4"}," }' $1
echo "];"

echo "const fs = ["
awk '/^f / {split($2, v1, /\//); split($3, v2, /\//); split($4, v3, /\//); print "  ["v1[1]-1", "v2[1]-1", "v3[1]-1"]," }' $1
echo "];"