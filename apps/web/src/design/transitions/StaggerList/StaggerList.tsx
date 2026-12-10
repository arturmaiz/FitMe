import { motion, type HTMLMotionProps } from 'motion/react';

import { listContainer, listItem } from '../../motion/variants';

/** A list whose items enter one after another (35 ms apart). Use with `StaggerItem`. */
export const StaggerList = (props: HTMLMotionProps<'ul'>) => (
  <motion.ul variants={listContainer} initial="initial" animate="animate" {...props} />
);

export const StaggerItem = (props: HTMLMotionProps<'li'>) => (
  <motion.li variants={listItem} {...props} />
);
