<script lang="ts">
  let open = $state(false);
</script>

<gs-select label="Size" required hideLabel ongs-open={(e) => (open = e.detail.open)}>
  <gs-option value="s">Small</gs-option>
</gs-select>
<gs-tree selection="single" ongs-select={(e) => e.detail.item.level}></gs-tree>
<gs-slider label="Volume" value={5}></gs-slider>
<p>{open}</p>
